import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { Garantia } from './entities/garantia.entity.js';
import { MovimientoGarantia } from './entities/movimiento-garantia.entity.js';
import { RegistrarMovimientoDto } from './dto/registrar-movimiento.dto.js';
import { dinero, hoyIso } from '../comun/fechas.js';
import { TipoMovimientoGarantia } from '../comun/tipos.js';

@Injectable()
export class GarantiasService {
  constructor(
    @InjectRepository(Garantia) private readonly repo: Repository<Garantia>,
    private readonly dataSource: DataSource,
  ) {}

  listar(): Promise<Garantia[]> {
    return this.repo.find({
      relations: { contrato: true, movimientos: true },
      order: { id: 'DESC' },
    });
  }

  async obtener(id: number): Promise<Garantia> {
    const garantia = await this.repo.findOne({
      where: { id },
      relations: { contrato: true, movimientos: true },
      order: { movimientos: { fecha: 'ASC' } },
    });
    if (!garantia) throw new NotFoundException(`No existe la garantía ${id}`);
    return garantia;
  }

  async porContrato(contratoId: number): Promise<Garantia> {
    const garantia = await this.repo.findOne({
      where: { contrato: { id: contratoId } },
      relations: { contrato: true, movimientos: true },
    });
    if (!garantia) throw new NotFoundException(`El contrato ${contratoId} no tiene garantía registrada`);
    return garantia;
  }

  /**
   * Registra un descuento o una devolución. El saldo por devolver nunca puede
   * quedar negativo: la suma de descuentos y devoluciones no supera lo recibido.
   */
  async registrarMovimiento(id: number, dto: RegistrarMovimientoDto): Promise<Garantia> {
    if (dto.tipo === TipoMovimientoGarantia.RECEPCION) {
      throw new BadRequestException('La recepción se registra al crear el contrato, no manualmente');
    }

    await this.dataSource.transaction(async (manager) => {
      const garantia = await manager.findOne(Garantia, { where: { id } });
      if (!garantia) throw new NotFoundException(`No existe la garantía ${id}`);

      const valor = dinero(dto.valor);
      if (valor > garantia.saldoPorDevolver) {
        throw new BadRequestException(
          `El movimiento (${valor}) supera el saldo disponible de la garantía (${garantia.saldoPorDevolver})`,
        );
      }

      await manager.save(
        manager.create(MovimientoGarantia, {
          garantia,
          tipo: dto.tipo,
          valor,
          fecha: dto.fecha ?? hoyIso(),
          motivo: dto.motivo ?? null,
        }),
      );

      const esDescuento = dto.tipo === TipoMovimientoGarantia.DESCUENTO;
      await manager.update(Garantia, id, {
        totalDescuentos: dinero(garantia.totalDescuentos + (esDescuento ? valor : 0)),
        totalDevuelto: dinero(garantia.totalDevuelto + (esDescuento ? 0 : valor)),
        saldoPorDevolver: dinero(garantia.saldoPorDevolver - valor),
      });
    });

    return this.obtener(id);
  }

  /** Resumen económico de las garantías en custodia (para el panel). */
  async resumen() {
    const [fila] = await this.repo.query<{ recibido: string; descuentos: string; devuelto: string; saldo: string; total: string }[]>(
      `SELECT COALESCE(SUM("valorRecibido"),0)::text AS recibido,
              COALESCE(SUM("totalDescuentos"),0)::text AS descuentos,
              COALESCE(SUM("totalDevuelto"),0)::text AS devuelto,
              COALESCE(SUM("saldoPorDevolver"),0)::text AS saldo,
              COUNT(*)::text AS total
       FROM garantias`,
    );
    return {
      garantias: Number(fila.total),
      totalRecibido: Number(fila.recibido),
      totalDescuentos: Number(fila.descuentos),
      totalDevuelto: Number(fila.devuelto),
      saldoEnCustodia: Number(fila.saldo),
    };
  }
}
