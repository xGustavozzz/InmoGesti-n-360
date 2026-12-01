import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { Contrato } from './entities/contrato.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { Arrendatario } from '../arrendatarios/entities/arrendatario.entity.js';
import { Pago } from '../pagos/entities/pago.entity.js';
import { Garantia } from '../garantias/entities/garantia.entity.js';
import { MovimientoGarantia } from '../garantias/entities/movimiento-garantia.entity.js';

import { CrearContratoDto } from './dto/crear-contrato.dto.js';
import { ActualizarContratoDto } from './dto/actualizar-contrato.dto.js';
import { FiltroContratosDto } from './dto/filtro-contratos.dto.js';
import { FinalizarContratoDto } from './dto/finalizar-contrato.dto.js';
import { RenovarContratoDto } from './dto/renovar-contrato.dto.js';

import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';
import { dinero, hoyIso, periodosEntre, sumarDias, vencimientoDelPeriodo } from '../comun/fechas.js';
import {
  Disponibilidad, EstadoArrendatario, EstadoContrato, EstadoPago,
  Modalidad, TipoMovimientoGarantia,
} from '../comun/tipos.js';

const ORDENABLES = ['codigo', 'fechaInicio', 'fechaFin', 'canonMensual', 'estado', 'id'];

/** Transiciones válidas del contrato (RF-16). */
const TRANSICIONES: Record<EstadoContrato, EstadoContrato[]> = {
  [EstadoContrato.PENDIENTE]: [EstadoContrato.ACTIVO, EstadoContrato.CANCELADO],
  [EstadoContrato.ACTIVO]: [EstadoContrato.FINALIZADO, EstadoContrato.CANCELADO],
  [EstadoContrato.FINALIZADO]: [],
  [EstadoContrato.CANCELADO]: [],
};

/** Estados que ocupan el inmueble y por tanto bloquean nuevas fechas. */
const OCUPAN = [EstadoContrato.ACTIVO, EstadoContrato.PENDIENTE];

@Injectable()
export class ContratosService {
  constructor(
    @InjectRepository(Contrato) private readonly repo: Repository<Contrato>,
    private readonly dataSource: DataSource,
  ) {}

  async listar(filtro: FiltroContratosDto): Promise<RespuestaPaginada<Contrato>> {
    const consulta = this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.inmueble', 'inmueble')
      .leftJoinAndSelect('c.arrendatario', 'arrendatario')
      .leftJoinAndSelect('c.propietario', 'propietario')
      .leftJoinAndSelect('c.oficina', 'oficina');

    if (filtro.buscar) {
      consulta.andWhere(
        '(c.codigo ILIKE :b OR inmueble.referencia ILIKE :b OR arrendatario.nombres ILIKE :b OR arrendatario.apellidos ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }
    if (filtro.estado) consulta.andWhere('c.estado = :estado', { estado: filtro.estado });
    if (filtro.inmuebleId) consulta.andWhere('inmueble.id = :inm', { inm: filtro.inmuebleId });
    if (filtro.arrendatarioId) consulta.andWhere('arrendatario.id = :arr', { arr: filtro.arrendatarioId });
    if (filtro.propietarioId) consulta.andWhere('propietario.id = :prop', { prop: filtro.propietarioId });
    if (filtro.oficinaId) consulta.andWhere('oficina.id = :ofi', { ofi: filtro.oficinaId });
    if (filtro.desde) consulta.andWhere('c.fechaFin >= :desde', { desde: filtro.desde });
    if (filtro.hasta) consulta.andWhere('c.fechaInicio <= :hasta', { hasta: filtro.hasta });

    if (filtro.vencenEnDias) {
      consulta
        .andWhere('c.estado = :activoV', { activoV: EstadoContrato.ACTIVO })
        .andWhere('c.fechaFin BETWEEN :hoy AND :limite', {
          hoy: hoyIso(),
          limite: sumarDias(hoyIso(), filtro.vencenEnDias),
        });
    }
    if (filtro.conMora) {
      consulta.andWhere(
        `EXISTS (SELECT 1 FROM pagos p WHERE p."contratoId" = c.id AND p.estado IN (:...morosos))`,
        { morosos: [EstadoPago.VENCIDO, EstadoPago.PARCIAL] },
      );
    }

    consulta
      .orderBy(`c.${campoOrden(filtro.ordenarPor, ORDENABLES, 'fechaInicio')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  /** Contratos del arrendatario autenticado, para su portal (RF-21). */
  misContratos(arrendatarioId: number, filtro: FiltroContratosDto): Promise<RespuestaPaginada<Contrato>> {
    // Se fija el filtro sobre la propia instancia: el spread perdería el getter `salto`.
    filtro.arrendatarioId = arrendatarioId;
    return this.listar(filtro);
  }

  async obtener(id: number): Promise<Contrato> {
    const contrato = await this.repo.findOne({
      where: { id },
      relations: { pagos: true, garantia: { movimientos: true } },
      order: { pagos: { periodo: 'ASC' } },
    });
    if (!contrato) throw new NotFoundException(`No existe el contrato ${id}`);
    return contrato;
  }

  /** Contratos activos cuyo fin cae dentro de los próximos N días (consulta 13.1.4). */
  proximosAVencer(dias = 30): Promise<Contrato[]> {
    return this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.inmueble', 'inmueble')
      .leftJoinAndSelect('c.arrendatario', 'arrendatario')
      .where('c.estado = :activo', { activo: EstadoContrato.ACTIVO })
      .andWhere('c.fechaFin BETWEEN :hoy AND :limite', { hoy: hoyIso(), limite: sumarDias(hoyIso(), dias) })
      .orderBy('c.fechaFin', 'ASC')
      .getMany();
  }

  /**
   * Alta de contrato en una sola transacción: valida solapamiento, genera el
   * plan de pagos completo y registra la garantía. Si algo falla, nada queda
   * a medias (RF-16 y regla 13.2).
   */
  async crear(dto: CrearContratoDto): Promise<Contrato> {
    if (dto.fechaInicio >= dto.fechaFin) {
      throw new BadRequestException('La fecha de fin debe ser posterior a la de inicio');
    }

    const id = await this.dataSource.transaction(async (manager) => {
      const inmueble = await manager.findOne(Inmueble, { where: { id: dto.inmuebleId } });
      if (!inmueble) throw new NotFoundException(`No existe el inmueble ${dto.inmuebleId}`);
      if (inmueble.modalidad === Modalidad.VENTA) {
        throw new BadRequestException(`El inmueble ${inmueble.referencia} está publicado solo para venta`);
      }
      if (inmueble.disponibilidad === Disponibilidad.VENDIDO) {
        throw new BadRequestException(`El inmueble ${inmueble.referencia} ya fue vendido`);
      }

      const arrendatario = await manager.findOne(Arrendatario, { where: { id: dto.arrendatarioId } });
      if (!arrendatario) throw new NotFoundException(`No existe el arrendatario ${dto.arrendatarioId}`);
      if (arrendatario.estado !== EstadoArrendatario.ACTIVO) {
        throw new BadRequestException('El arrendatario está inactivo');
      }

      await this.verificarSolapamiento(manager, dto.inmuebleId, dto.fechaInicio, dto.fechaFin);

      const activarAhora = dto.activarAhora ?? false;
      const valorGarantia = dto.valorGarantia ?? dto.canonMensual;

      const contrato = await manager.save(
        manager.create(Contrato, {
          codigo: await this.siguienteCodigo(manager),
          fechaInicio: dto.fechaInicio,
          fechaFin: dto.fechaFin,
          canonMensual: dto.canonMensual,
          valorGarantia,
          diaVencimiento: dto.diaVencimiento ?? 5,
          condiciones: dto.condiciones ?? null,
          observaciones: dto.observaciones ?? null,
          estado: activarAhora ? EstadoContrato.ACTIVO : EstadoContrato.PENDIENTE,
          inmueble,
          arrendatario,
          propietario: inmueble.propietario,
          oficina: inmueble.oficinaResponsable,
        }),
      );

      await this.generarPlanDePagos(manager, contrato);

      if (valorGarantia > 0) {
        const garantia = await manager.save(
          manager.create(Garantia, {
            contrato,
            valorRecibido: valorGarantia,
            fechaRecepcion: dto.fechaInicio,
            totalDescuentos: 0,
            totalDevuelto: 0,
            saldoPorDevolver: valorGarantia,
          }),
        );
        await manager.save(
          manager.create(MovimientoGarantia, {
            garantia,
            tipo: TipoMovimientoGarantia.RECEPCION,
            valor: valorGarantia,
            fecha: dto.fechaInicio,
            motivo: 'Recepción de la garantía al firmar el contrato.',
          }),
        );
      }

      if (activarAhora) {
        await manager.update(Inmueble, inmueble.id, { disponibilidad: Disponibilidad.ALQUILADO });
      }

      return contrato.id;
    });

    return this.obtener(id);
  }

  async actualizar(id: number, dto: ActualizarContratoDto): Promise<Contrato> {
    const contrato = await this.obtener(id);
    if (contrato.estado === EstadoContrato.FINALIZADO || contrato.estado === EstadoContrato.CANCELADO) {
      throw new BadRequestException(`Un contrato ${contrato.estado} no se modifica`);
    }

    await this.dataSource.transaction(async (manager) => {
      if (dto.fechaFin && dto.fechaFin !== contrato.fechaFin) {
        if (dto.fechaFin < contrato.fechaFin) {
          throw new BadRequestException('La fecha de fin solo puede extenderse; para acortarla, finalice el contrato');
        }
        await this.verificarSolapamiento(manager, contrato.inmueble.id, contrato.fechaInicio, dto.fechaFin, id);
        contrato.fechaFin = dto.fechaFin;
      }
      if (dto.diaVencimiento !== undefined) contrato.diaVencimiento = dto.diaVencimiento;
      if (dto.condiciones !== undefined) contrato.condiciones = dto.condiciones;
      if (dto.observaciones !== undefined) contrato.observaciones = dto.observaciones;

      await manager.save(Contrato, contrato);
      // Las cuotas que falten por el período extendido se añaden al plan.
      await this.generarPlanDePagos(manager, contrato);
    });

    return this.obtener(id);
  }

  /** Pendiente → Activo: marca el inmueble como alquilado. */
  async activar(id: number): Promise<Contrato> {
    const contrato = await this.obtener(id);
    this.validarTransicion(contrato.estado, EstadoContrato.ACTIVO);

    await this.dataSource.transaction(async (manager) => {
      await manager.update(Contrato, id, { estado: EstadoContrato.ACTIVO });
      await manager.update(Inmueble, contrato.inmueble.id, { disponibilidad: Disponibilidad.ALQUILADO });
    });

    return this.obtener(id);
  }

  /**
   * Activo → Finalizado: libera el inmueble, anula las cuotas futuras aún no
   * cobradas y liquida la garantía (descuento y devolución del saldo).
   */
  async finalizar(id: number, dto: FinalizarContratoDto): Promise<Contrato> {
    const contrato = await this.obtener(id);
    this.validarTransicion(contrato.estado, EstadoContrato.FINALIZADO);

    const fecha = dto.fecha ?? hoyIso();
    const descuento = dinero(dto.descuentoGarantia ?? 0);

    await this.dataSource.transaction(async (manager) => {
      const garantia = contrato.garantia;
      if (descuento > 0) {
        if (!garantia) throw new BadRequestException('El contrato no tiene garantía sobre la que descontar');
        if (descuento > garantia.saldoPorDevolver) {
          throw new BadRequestException(
            `El descuento (${descuento}) supera el saldo de la garantía (${garantia.saldoPorDevolver})`,
          );
        }
      }

      if (garantia) {
        const saldoTrasDescuento = dinero(garantia.saldoPorDevolver - descuento);
        const devolver = (dto.devolverSaldo ?? true) ? saldoTrasDescuento : 0;

        if (descuento > 0) {
          await manager.save(
            manager.create(MovimientoGarantia, {
              garantia, tipo: TipoMovimientoGarantia.DESCUENTO, valor: descuento, fecha,
              motivo: dto.motivoDescuento ?? 'Descuento aplicado al finalizar el contrato.',
            }),
          );
        }
        if (devolver > 0) {
          await manager.save(
            manager.create(MovimientoGarantia, {
              garantia, tipo: TipoMovimientoGarantia.DEVOLUCION, valor: devolver, fecha,
              motivo: 'Devolución del saldo de la garantía al arrendatario.',
            }),
          );
        }

        await manager.update(Garantia, garantia.id, {
          totalDescuentos: dinero(garantia.totalDescuentos + descuento),
          totalDevuelto: dinero(garantia.totalDevuelto + devolver),
          saldoPorDevolver: dinero(saldoTrasDescuento - devolver),
        });
      }

      // Las cuotas de períodos posteriores a la terminación dejan de exigirse.
      await manager
        .createQueryBuilder()
        .delete()
        .from(Pago)
        .where('"contratoId" = :id', { id })
        .andWhere('estado = :pendiente', { pendiente: EstadoPago.PENDIENTE })
        .andWhere('"fechaVencimiento" > :fecha', { fecha })
        .execute();

      await manager.update(Contrato, id, {
        estado: EstadoContrato.FINALIZADO,
        fechaFin: fecha < contrato.fechaFin ? fecha : contrato.fechaFin,
        observaciones: dto.observaciones ?? contrato.observaciones,
      });
      await manager.update(Inmueble, contrato.inmueble.id, { disponibilidad: Disponibilidad.DISPONIBLE });
    });

    return this.obtener(id);
  }

  /** Cancela un contrato sin cobros registrados y libera el inmueble. */
  async cancelar(id: number, motivo?: string): Promise<Contrato> {
    const contrato = await this.obtener(id);
    this.validarTransicion(contrato.estado, EstadoContrato.CANCELADO);

    const cobrado = contrato.pagos.reduce((suma, p) => suma + p.abono, 0);
    if (cobrado > 0) {
      throw new BadRequestException(
        `El contrato ya registra cobros por $${dinero(cobrado).toFixed(2)}: debe finalizarse, no cancelarse`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(Pago, { contrato: { id } });
      if (contrato.garantia) await manager.delete(Garantia, { id: contrato.garantia.id });

      await manager.update(Contrato, id, {
        estado: EstadoContrato.CANCELADO,
        observaciones: motivo ?? contrato.observaciones,
      });
      if (contrato.inmueble.disponibilidad === Disponibilidad.ALQUILADO) {
        await manager.update(Inmueble, contrato.inmueble.id, { disponibilidad: Disponibilidad.DISPONIBLE });
      }
    });

    return this.obtener(id);
  }

  /** Renovación: finaliza el vigente y crea uno nuevo encadenado al anterior. */
  async renovar(id: number, dto: RenovarContratoDto): Promise<Contrato> {
    const anterior = await this.obtener(id);
    if (anterior.estado !== EstadoContrato.ACTIVO) {
      throw new BadRequestException('Solo se renueva un contrato activo');
    }
    if (dto.fechaInicio <= anterior.fechaFin) {
      throw new BadRequestException(`La renovación debe iniciar después del ${anterior.fechaFin}`);
    }

    await this.finalizar(id, { fecha: anterior.fechaFin, devolverSaldo: false, observaciones: 'Finalizado por renovación.' });

    return this.crear({
      inmuebleId: anterior.inmueble.id,
      arrendatarioId: anterior.arrendatario.id,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin,
      canonMensual: dto.canonMensual ?? anterior.canonMensual,
      valorGarantia: 0, // la garantía del contrato anterior se traslada
      diaVencimiento: anterior.diaVencimiento,
      condiciones: anterior.condiciones ?? undefined,
      observaciones: dto.observaciones ?? `Renovación del contrato ${anterior.codigo}.`,
      activarAhora: true,
    });
  }

  /** Borrado lógico; solo si no hay dinero registrado. */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const contrato = await this.obtener(id);
    const cobrado = contrato.pagos.reduce((suma, p) => suma + p.abono, 0);
    if (cobrado > 0) {
      throw new BadRequestException('No se elimina un contrato con cobros registrados');
    }
    await this.repo.softDelete(id);
    return { mensaje: `Contrato ${contrato.codigo} archivado (borrado lógico)` };
  }

  // ---------------- apoyo ----------------

  private validarTransicion(actual: EstadoContrato, destino: EstadoContrato): void {
    if (!TRANSICIONES[actual].includes(destino)) {
      throw new BadRequestException(`Un contrato ${actual} no puede pasar a ${destino}`);
    }
  }

  /** Regla 13.2: un inmueble no puede tener dos contratos vigentes solapados. */
  private async verificarSolapamiento(
    manager: EntityManager, inmuebleId: number, desde: string, hasta: string, excluirId?: number,
  ): Promise<void> {
    const consulta = manager
      .createQueryBuilder(Contrato, 'c')
      .where('c.inmuebleId = :inmuebleId', { inmuebleId })
      .andWhere('c.estado IN (:...estados)', { estados: OCUPAN })
      .andWhere('c.fechaInicio <= :hasta AND c.fechaFin >= :desde', { desde, hasta });
    if (excluirId) consulta.andWhere('c.id <> :excluirId', { excluirId });

    const conflicto = await consulta.getOne();
    if (conflicto) {
      throw new BadRequestException(
        `El inmueble ya tiene el contrato ${conflicto.codigo} (${conflicto.estado}) del ${conflicto.fechaInicio} al ${conflicto.fechaFin}`,
      );
    }
  }

  /** Crea las cuotas mensuales que falten; no toca las ya existentes. */
  private async generarPlanDePagos(manager: EntityManager, contrato: Contrato): Promise<void> {
    const existentes = await manager.find(Pago, { where: { contrato: { id: contrato.id } } });
    const yaCreados = new Set(existentes.map((p) => p.periodo));
    let secuencia = await this.ultimaSecuenciaPago(manager);

    const nuevos = periodosEntre(contrato.fechaInicio, contrato.fechaFin)
      .filter((periodo) => !yaCreados.has(periodo))
      .map((periodo) => {
        secuencia += 1;
        return manager.create(Pago, {
          codigo: `PAG-${String(secuencia).padStart(6, '0')}`,
          periodo,
          fechaVencimiento: vencimientoDelPeriodo(periodo, contrato.diaVencimiento),
          fechaPago: null,
          valorMensual: contrato.canonMensual,
          abono: 0,
          saldo: contrato.canonMensual,
          metodo: null,
          comprobante: null,
          observaciones: null,
          estado: EstadoPago.PENDIENTE,
          contrato,
        });
      });

    if (nuevos.length > 0) await manager.save(nuevos);
  }

  /** Última secuencia usada en los códigos PAG-xxxxxx, para no repetirlos. */
  private async ultimaSecuenciaPago(manager: EntityManager): Promise<number> {
    const [fila] = await manager.query<{ max: string | null }[]>(
      `SELECT MAX(CAST(SUBSTRING(codigo FROM 5) AS INTEGER))::text AS max FROM pagos WHERE codigo ~ '^PAG-[0-9]+$'`,
    );
    return Number(fila?.max ?? 0);
  }

  private async siguienteCodigo(manager: EntityManager): Promise<string> {
    const [fila] = await manager.query<{ max: string | null }[]>(
      `SELECT MAX(CAST(SUBSTRING(codigo FROM 5) AS INTEGER))::text AS max FROM contratos WHERE codigo ~ '^CTR-[0-9]+$'`,
    );
    const siguiente = Number(fila?.max ?? 0) + 1;
    return `CTR-${String(siguiente).padStart(4, '0')}`;
  }
}
