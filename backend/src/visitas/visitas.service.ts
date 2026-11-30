import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

import { Visita } from './entities/visita.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { CrearVisitaDto } from './dto/crear-visita.dto.js';
import { ActualizarVisitaDto } from './dto/actualizar-visita.dto.js';
import { FiltroVisitasDto } from './dto/filtro-visitas.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';
import { Disponibilidad, EstadoVisita } from '../comun/tipos.js';

const ORDENABLES = ['fecha', 'hora', 'estado', 'id'];

/** Transiciones admitidas del estado de una visita. */
const TRANSICIONES: Record<EstadoVisita, EstadoVisita[]> = {
  [EstadoVisita.PROGRAMADA]: [EstadoVisita.REALIZADA, EstadoVisita.CANCELADA, EstadoVisita.REPROGRAMADA],
  [EstadoVisita.REPROGRAMADA]: [EstadoVisita.REALIZADA, EstadoVisita.CANCELADA, EstadoVisita.REPROGRAMADA],
  [EstadoVisita.REALIZADA]: [],
  [EstadoVisita.CANCELADA]: [],
};

@Injectable()
export class VisitasService {
  constructor(
    @InjectRepository(Visita) private readonly repo: Repository<Visita>,
    @InjectRepository(Inmueble) private readonly inmuebles: Repository<Inmueble>,
    @InjectRepository(Cliente) private readonly clientes: Repository<Cliente>,
  ) {}

  async listar(filtro: FiltroVisitasDto): Promise<RespuestaPaginada<Visita>> {
    const consulta = this.repo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.inmueble', 'inmueble')
      .leftJoinAndSelect('v.cliente', 'cliente');

    if (filtro.estado) consulta.andWhere('v.estado = :estado', { estado: filtro.estado });
    if (filtro.inmuebleId) consulta.andWhere('inmueble.id = :inm', { inm: filtro.inmuebleId });
    if (filtro.clienteId) consulta.andWhere('cliente.id = :cli', { cli: filtro.clienteId });
    if (filtro.desde) consulta.andWhere('v.fecha >= :desde', { desde: filtro.desde });
    if (filtro.hasta) consulta.andWhere('v.fecha <= :hasta', { hasta: filtro.hasta });

    consulta
      .orderBy(`v.${campoOrden(filtro.ordenarPor, ORDENABLES, 'fecha')}`, filtro.direccion)
      .addOrderBy('v.hora', filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  /** Agenda del día o del rango indicado, sin paginar, para la vista de calendario. */
  agenda(desde: string, hasta: string): Promise<Visita[]> {
    return this.repo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.inmueble', 'inmueble')
      .leftJoinAndSelect('v.cliente', 'cliente')
      .where('v.fecha BETWEEN :desde AND :hasta', { desde, hasta })
      .andWhere('v.estado <> :cancelada', { cancelada: EstadoVisita.CANCELADA })
      .orderBy('v.fecha', 'ASC')
      .addOrderBy('v.hora', 'ASC')
      .getMany();
  }

  async obtener(id: number): Promise<Visita> {
    const visita = await this.repo.findOne({ where: { id } });
    if (!visita) throw new NotFoundException(`No existe la visita ${id}`);
    return visita;
  }

  async crear(dto: CrearVisitaDto): Promise<Visita> {
    const inmueble = await this.inmuebles.findOne({ where: { id: dto.inmuebleId } });
    if (!inmueble) throw new NotFoundException(`No existe el inmueble ${dto.inmuebleId}`);
    const cliente = await this.clientes.findOne({ where: { id: dto.clienteId } });
    if (!cliente) throw new NotFoundException(`No existe el cliente ${dto.clienteId}`);

    if (inmueble.disponibilidad === Disponibilidad.VENDIDO || inmueble.disponibilidad === Disponibilidad.ALQUILADO) {
      throw new BadRequestException(`No se agendan visitas a un inmueble en estado ${inmueble.disponibilidad}`);
    }

    await this.verificarHorarioLibre(dto.inmuebleId, dto.fecha, dto.hora);

    return this.repo.save(
      this.repo.create({
        inmueble,
        cliente,
        fecha: dto.fecha,
        hora: this.normalizarHora(dto.hora),
        estado: EstadoVisita.PROGRAMADA,
        comentario: dto.comentario ?? null,
      }),
    );
  }

  async actualizar(id: number, dto: ActualizarVisitaDto): Promise<Visita> {
    const visita = await this.obtener(id);

    if (dto.estado && dto.estado !== visita.estado) {
      if (!TRANSICIONES[visita.estado].includes(dto.estado)) {
        throw new BadRequestException(`Una visita ${visita.estado} no puede pasar a ${dto.estado}`);
      }
      visita.estado = dto.estado;
    }

    const nuevaFecha = dto.fecha ?? visita.fecha;
    const nuevaHora = dto.hora ? this.normalizarHora(dto.hora) : visita.hora;
    if (nuevaFecha !== visita.fecha || nuevaHora !== visita.hora) {
      await this.verificarHorarioLibre(visita.inmueble.id, nuevaFecha, nuevaHora, id);
      visita.fecha = nuevaFecha;
      visita.hora = nuevaHora;
    }

    if (dto.clienteId !== undefined) {
      const cliente = await this.clientes.findOne({ where: { id: dto.clienteId } });
      if (!cliente) throw new NotFoundException(`No existe el cliente ${dto.clienteId}`);
      visita.cliente = cliente;
    }
    if (dto.comentario !== undefined) visita.comentario = dto.comentario;

    return this.repo.save(visita);
  }

  /** Cancelar es la operación de baja: la visita queda en el historial. */
  async cancelar(id: number, motivo?: string): Promise<Visita> {
    const visita = await this.obtener(id);
    if (!TRANSICIONES[visita.estado].includes(EstadoVisita.CANCELADA)) {
      throw new BadRequestException(`Una visita ${visita.estado} ya no puede cancelarse`);
    }
    visita.estado = EstadoVisita.CANCELADA;
    if (motivo) visita.comentario = motivo;
    return this.repo.save(visita);
  }

  async eliminar(id: number): Promise<{ mensaje: string }> {
    const visita = await this.obtener(id);
    if (visita.estado === EstadoVisita.REALIZADA) {
      throw new BadRequestException('Una visita realizada no se elimina: forma parte del historial');
    }
    await this.repo.delete(id);
    return { mensaje: 'Visita eliminada' };
  }

  /** Regla RF-06: no se permiten dos visitas al mismo inmueble en la misma fecha y hora. */
  private async verificarHorarioLibre(
    inmuebleId: number, fecha: string, hora: string, excluirId?: number,
  ): Promise<void> {
    const ocupada = await this.repo.findOne({
      where: {
        inmueble: { id: inmuebleId },
        fecha,
        hora: this.normalizarHora(hora),
        estado: Not(EstadoVisita.CANCELADA),
        ...(excluirId ? { id: Not(excluirId) } : {}),
      },
    });
    if (ocupada) {
      throw new ConflictException(`El inmueble ya tiene una visita el ${fecha} a las ${hora}`);
    }
  }

  private normalizarHora(hora: string): string {
    return hora.length === 5 ? `${hora}:00` : hora;
  }
}
