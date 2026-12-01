import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { Pago } from './entities/pago.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { RegistrarPagoDto } from './dto/registrar-pago.dto.js';
import { FiltroPagosDto } from './dto/filtro-pagos.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';
import { dinero, hoyIso } from '../comun/fechas.js';
import { EstadoContrato, EstadoPago } from '../comun/tipos.js';

const ORDENABLES = ['periodo', 'fechaVencimiento', 'valorMensual', 'saldo', 'estado', 'codigo', 'id'];

@Injectable()
export class PagosService {
  constructor(
    @InjectRepository(Pago) private readonly repo: Repository<Pago>,
    private readonly dataSource: DataSource,
  ) {}

  async listar(filtro: FiltroPagosDto): Promise<RespuestaPaginada<Pago>> {
    const consulta = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.contrato', 'contrato')
      .leftJoinAndSelect('contrato.inmueble', 'inmueble')
      .leftJoinAndSelect('contrato.arrendatario', 'arrendatario');

    if (filtro.buscar) {
      consulta.andWhere('(p.codigo ILIKE :b OR contrato.codigo ILIKE :b OR p.comprobante ILIKE :b)', {
        b: `%${filtro.buscar}%`,
      });
    }
    if (filtro.estado) consulta.andWhere('p.estado = :estado', { estado: filtro.estado });
    if (filtro.contratoId) consulta.andWhere('contrato.id = :ctr', { ctr: filtro.contratoId });
    if (filtro.arrendatarioId) consulta.andWhere('arrendatario.id = :arr', { arr: filtro.arrendatarioId });
    if (filtro.inmuebleId) consulta.andWhere('inmueble.id = :inm', { inm: filtro.inmuebleId });
    if (filtro.periodo) consulta.andWhere('p.periodo = :periodo', { periodo: filtro.periodo });
    if (filtro.desde) consulta.andWhere('p.fechaVencimiento >= :desde', { desde: filtro.desde });
    if (filtro.hasta) consulta.andWhere('p.fechaVencimiento <= :hasta', { hasta: filtro.hasta });
    if (filtro.soloMora) {
      consulta.andWhere('p.saldo > 0').andWhere('p.fechaVencimiento < :hoy', { hoy: hoyIso() });
    }

    consulta
      .orderBy(`p.${campoOrden(filtro.ordenarPor, ORDENABLES, 'fechaVencimiento')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  async obtener(id: number): Promise<Pago> {
    const pago = await this.repo.findOne({ where: { id }, relations: { contrato: true } });
    if (!pago) throw new NotFoundException(`No existe el pago ${id}`);
    return pago;
  }

  /**
   * Estado de cuenta de un contrato: cuotas, totales y mora (RF-18).
   * Un contrato pendiente o cancelado no tiene cuotas: eso no es un error,
   * se devuelve el estado en cero.
   */
  async estadoCuenta(contratoId: number) {
    const contrato = await this.dataSource.getRepository(Contrato).findOne({
      where: { id: contratoId },
      select: { id: true },
    });
    if (!contrato) throw new NotFoundException(`No existe el contrato ${contratoId}`);

    const pagos = await this.repo.find({
      where: { contrato: { id: contratoId } },
      order: { periodo: 'ASC' },
    });

    const hoy = hoyIso();
    const totalFacturado = dinero(pagos.reduce((s, p) => s + p.valorMensual, 0));
    const totalCobrado = dinero(pagos.reduce((s, p) => s + p.abono, 0));
    const enMora = pagos.filter((p) => p.saldo > 0 && p.fechaVencimiento < hoy);

    return {
      contratoId,
      cuotas: pagos.length,
      totalFacturado,
      totalCobrado,
      saldoTotal: dinero(totalFacturado - totalCobrado),
      cuotasEnMora: enMora.length,
      montoEnMora: dinero(enMora.reduce((s, p) => s + p.saldo, 0)),
      porcentajeCobrado: totalFacturado === 0 ? 0 : dinero((totalCobrado / totalFacturado) * 100),
      pagos,
    };
  }

  /**
   * Registra un abono total o parcial. El estado se deriva del saldo, nunca se
   * envía desde el cliente, y todo ocurre en una transacción (regla 13.2).
   */
  async registrarPago(id: number, dto: RegistrarPagoDto): Promise<Pago> {
    await this.dataSource.transaction(async (manager) => {
      const pago = await manager.findOne(Pago, { where: { id }, relations: { contrato: true } });
      if (!pago) throw new NotFoundException(`No existe el pago ${id}`);

      if (pago.contrato.estado === EstadoContrato.CANCELADO) {
        throw new BadRequestException('No se registran abonos sobre un contrato cancelado');
      }
      if (pago.estado === EstadoPago.PAGADO) {
        throw new BadRequestException(`La cuota ${pago.codigo} (${pago.periodo}) ya está pagada`);
      }

      const valor = dinero(dto.valor);
      if (valor > pago.saldo) {
        throw new BadRequestException(
          `El abono (${valor}) supera el saldo pendiente de la cuota (${pago.saldo})`,
        );
      }

      const abono = dinero(pago.abono + valor);
      const saldo = dinero(pago.valorMensual - abono);
      const fechaPago = dto.fechaPago ?? hoyIso();

      await manager.update(Pago, id, {
        abono,
        saldo,
        fechaPago,
        metodo: dto.metodo,
        comprobante: dto.comprobante ?? pago.comprobante,
        observaciones: dto.observaciones ?? pago.observaciones,
        estado: saldo === 0 ? EstadoPago.PAGADO : EstadoPago.PARCIAL,
      });
    });

    return this.obtener(id);
  }

  /**
   * Marca como Vencidas las cuotas pendientes cuyo vencimiento ya pasó.
   * Se expone como operación del panel para no depender de tareas programadas.
   */
  async actualizarVencidas(): Promise<{ actualizadas: number }> {
    const resultado = await this.repo
      .createQueryBuilder()
      .update(Pago)
      .set({ estado: EstadoPago.VENCIDO })
      .where('estado = :pendiente', { pendiente: EstadoPago.PENDIENTE })
      .andWhere('"fechaVencimiento" < :hoy', { hoy: hoyIso() })
      .andWhere('saldo > 0')
      .execute();

    return { actualizadas: resultado.affected ?? 0 };
  }

  /** Cuotas de un arrendatario, para su portal (RF-21). */
  misPagos(arrendatarioId: number, filtro: FiltroPagosDto): Promise<RespuestaPaginada<Pago>> {
    // Se fija el filtro sobre la propia instancia: el spread perdería el getter `salto`.
    filtro.arrendatarioId = arrendatarioId;
    return this.listar(filtro);
  }
}
