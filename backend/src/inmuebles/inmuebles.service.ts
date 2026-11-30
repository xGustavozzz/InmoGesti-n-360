import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Inmueble } from './entities/inmueble.entity.js';
import { Oficina } from '../oficinas/entities/oficina.entity.js';
import { Propietario } from '../propietarios/entities/propietario.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { CrearInmuebleDto } from './dto/crear-inmueble.dto.js';
import { ActualizarInmuebleDto } from './dto/actualizar-inmueble.dto.js';
import { FiltroInmueblesDto } from './dto/filtro-inmuebles.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';
import { Disponibilidad, EstadoContrato, Modalidad, TipoInmueble } from '../comun/tipos.js';

const ORDENABLES = ['referencia', 'tipo', 'superficieM2', 'precioVenta', 'precioAlquiler', 'ciudad', 'id'];

/** Estados que impiden ofertar el inmueble. */
const NO_OFERTABLES = [Disponibilidad.ALQUILADO, Disponibilidad.VENDIDO, Disponibilidad.EN_MANTENIMIENTO];

@Injectable()
export class InmueblesService {
  constructor(
    @InjectRepository(Inmueble) private readonly repo: Repository<Inmueble>,
    @InjectRepository(Propietario) private readonly propietarios: Repository<Propietario>,
    @InjectRepository(Oficina) private readonly oficinas: Repository<Oficina>,
    @InjectRepository(Contrato) private readonly contratos: Repository<Contrato>,
  ) {}

  async listar(filtro: FiltroInmueblesDto): Promise<RespuestaPaginada<Inmueble>> {
    const consulta = this.repo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.propietario', 'propietario')
      .leftJoinAndSelect('i.oficinaResponsable', 'oficina')
      .leftJoinAndSelect('i.oficinaLlaves', 'oficinaLlaves')
      .leftJoinAndSelect('i.imagenes', 'imagenes');

    if (filtro.buscar) {
      consulta.andWhere(
        '(i.referencia ILIKE :b OR i.direccion ILIKE :b OR i.zona ILIKE :b OR i.ciudad ILIKE :b OR i.descripcion ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }
    if (filtro.tipo) consulta.andWhere('i.tipo = :tipo', { tipo: filtro.tipo });
    if (filtro.modalidad) {
      // "Venta" también debe encontrar los inmuebles publicados en ambas modalidades.
      consulta.andWhere('(i.modalidad = :modalidad OR i.modalidad = :ambas)', {
        modalidad: filtro.modalidad,
        ambas: Modalidad.AMBAS,
      });
    }
    if (filtro.disponibilidad) consulta.andWhere('i.disponibilidad = :disp', { disp: filtro.disponibilidad });
    if (filtro.ciudad) consulta.andWhere('i.ciudad ILIKE :ciudad', { ciudad: filtro.ciudad });
    if (filtro.canton) consulta.andWhere('i.canton ILIKE :canton', { canton: filtro.canton });
    if (filtro.zona) consulta.andWhere('i.zona ILIKE :zona', { zona: `%${filtro.zona}%` });
    if (filtro.superficieMin !== undefined) consulta.andWhere('i.superficieM2 >= :sMin', { sMin: filtro.superficieMin });
    if (filtro.superficieMax !== undefined) consulta.andWhere('i.superficieM2 <= :sMax', { sMax: filtro.superficieMax });
    if (filtro.habitacionesMin !== undefined) consulta.andWhere('i.habitaciones >= :hMin', { hMin: filtro.habitacionesMin });
    if (filtro.propietarioId) consulta.andWhere('propietario.id = :propId', { propId: filtro.propietarioId });
    if (filtro.oficinaId) consulta.andWhere('oficina.id = :ofiId', { ofiId: filtro.oficinaId });

    // El rango de precio se aplica sobre el precio que corresponde a la modalidad consultada.
    const campoPrecio =
      filtro.modalidad === Modalidad.ALQUILER ? 'i.precioAlquiler'
        : filtro.modalidad === Modalidad.VENTA ? 'i.precioVenta'
          : 'COALESCE(i.precioAlquiler, i.precioVenta)';
    if (filtro.precioMin !== undefined) consulta.andWhere(`${campoPrecio} >= :pMin`, { pMin: filtro.precioMin });
    if (filtro.precioMax !== undefined) consulta.andWhere(`${campoPrecio} <= :pMax`, { pMax: filtro.precioMax });

    if (filtro.soloDisponibles) {
      consulta.andWhere('i.disponibilidad = :libre', { libre: Disponibilidad.DISPONIBLE });
    }

    consulta
      .orderBy(`i.${campoOrden(filtro.ordenarPor, ORDENABLES, 'referencia')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  async obtener(id: number): Promise<Inmueble> {
    const inmueble = await this.repo.findOne({ where: { id }, relations: { imagenes: true } });
    if (!inmueble) throw new NotFoundException(`No existe el inmueble ${id}`);
    return inmueble;
  }

  /** Historial de contratos del inmueble, del más reciente al más antiguo. */
  async historialContratos(id: number): Promise<Contrato[]> {
    await this.obtener(id);
    return this.contratos.find({ where: { inmueble: { id } }, order: { fechaInicio: 'DESC' } });
  }

  /**
   * Disponibilidad real en un rango (RF-17): un inmueble está libre si su estado
   * lo permite y ningún contrato vigente o pendiente se solapa con las fechas.
   */
  async verificarDisponibilidad(id: number, desde: string, hasta: string) {
    if (desde > hasta) throw new BadRequestException('La fecha de inicio no puede ser posterior a la de fin');
    const inmueble = await this.obtener(id);

    const solapados = await this.contratos
      .createQueryBuilder('c')
      .where('c.inmuebleId = :id', { id })
      .andWhere('c.estado IN (:...estados)', { estados: [EstadoContrato.ACTIVO, EstadoContrato.PENDIENTE] })
      .andWhere('c.fechaInicio <= :hasta AND c.fechaFin >= :desde', { desde, hasta })
      .getMany();

    const motivos: string[] = [];
    if (NO_OFERTABLES.includes(inmueble.disponibilidad)) {
      motivos.push(`El inmueble está en estado ${inmueble.disponibilidad}`);
    }
    for (const contrato of solapados) {
      motivos.push(`El contrato ${contrato.codigo} (${contrato.estado}) ocupa del ${contrato.fechaInicio} al ${contrato.fechaFin}`);
    }

    return {
      inmuebleId: id,
      referencia: inmueble.referencia,
      desde,
      hasta,
      disponible: motivos.length === 0,
      motivos,
      contratosEnConflicto: solapados.map((c) => ({
        id: c.id, codigo: c.codigo, estado: c.estado, fechaInicio: c.fechaInicio, fechaFin: c.fechaFin,
      })),
    };
  }

  async crear(dto: CrearInmuebleDto): Promise<Inmueble> {
    const existe = await this.repo.findOne({ where: { referencia: dto.referencia } });
    if (existe) throw new ConflictException(`La referencia ${dto.referencia} ya está registrada`);

    const inmueble = this.repo.create(await this.armar(dto));
    const guardado = await this.repo.save(inmueble);
    return this.obtener(guardado.id);
  }

  async actualizar(id: number, dto: ActualizarInmuebleDto): Promise<Inmueble> {
    const inmueble = await this.obtener(id);

    if (dto.referencia && dto.referencia !== inmueble.referencia) {
      const existe = await this.repo.findOne({ where: { referencia: dto.referencia } });
      if (existe) throw new ConflictException(`La referencia ${dto.referencia} ya está registrada`);
    }

    // Un inmueble con contrato activo no puede marcarse como Disponible ni Vendido.
    if (dto.disponibilidad && dto.disponibilidad !== inmueble.disponibilidad) {
      await this.validarCambioDisponibilidad(id, dto.disponibilidad);
    }

    Object.assign(inmueble, await this.armar({ ...dto }, inmueble));
    await this.repo.save(inmueble);
    return this.obtener(id);
  }

  async cambiarDisponibilidad(id: number, disponibilidad: Disponibilidad): Promise<Inmueble> {
    await this.obtener(id);
    await this.validarCambioDisponibilidad(id, disponibilidad);
    await this.repo.update(id, { disponibilidad });
    return this.obtener(id);
  }

  /** Un inmueble con contratos o visitas no se elimina: se marca En mantenimiento. */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const inmueble = await this.repo.findOne({ where: { id }, relations: { contratos: true, visitas: true } });
    if (!inmueble) throw new NotFoundException(`No existe el inmueble ${id}`);

    const activos = inmueble.contratos.filter((c) => c.estado === EstadoContrato.ACTIVO).length;
    if (activos > 0) throw new BadRequestException(`No se puede eliminar: tiene ${activos} contrato(s) activo(s)`);

    if (inmueble.contratos.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar: el inmueble tiene ${inmueble.contratos.length} contrato(s) en su historial`,
      );
    }

    await this.repo.delete(id);
    return { mensaje: 'Inmueble eliminado' };
  }

  private async validarCambioDisponibilidad(id: number, destino: Disponibilidad): Promise<void> {
    if (destino === Disponibilidad.ALQUILADO) return;

    const activo = await this.contratos.findOne({
      where: { inmueble: { id }, estado: EstadoContrato.ACTIVO },
    });
    if (activo) {
      throw new BadRequestException(
        `El inmueble tiene el contrato activo ${activo.codigo}: no puede pasar a ${destino}`,
      );
    }
  }

  /** Resuelve relaciones y normaliza a null las características que no aplican al tipo. */
  private async armar(
    dto: ActualizarInmuebleDto,
    actual?: Inmueble,
  ): Promise<Partial<Inmueble>> {
    const tipo = dto.tipo ?? actual?.tipo;
    const modalidad = dto.modalidad ?? actual?.modalidad;
    const datos: Partial<Inmueble> = {};

    const copiar = <K extends keyof ActualizarInmuebleDto & keyof Inmueble>(clave: K) => {
      if (dto[clave] !== undefined) (datos as Record<string, unknown>)[clave] = dto[clave];
    };
    (['referencia', 'tipo', 'superficieM2', 'direccion', 'ciudad', 'canton', 'zona', 'modalidad', 'disponibilidad'] as const)
      .forEach((clave) => copiar(clave));
    if (dto.descripcion !== undefined) datos.descripcion = dto.descripcion;

    if (dto.propietarioId !== undefined) {
      const propietario = await this.propietarios.findOne({ where: { id: dto.propietarioId } });
      if (!propietario) throw new NotFoundException(`No existe el propietario ${dto.propietarioId}`);
      datos.propietario = propietario;
    }
    if (dto.oficinaResponsableId !== undefined) {
      datos.oficinaResponsable = await this.oficinaObligatoria(dto.oficinaResponsableId);
    }
    if (dto.oficinaLlavesId !== undefined) {
      datos.oficinaLlaves = dto.oficinaLlavesId === null ? null : await this.oficinaObligatoria(dto.oficinaLlavesId);
    }

    // Precios coherentes con la modalidad publicada.
    const incluyeVenta = modalidad === Modalidad.VENTA || modalidad === Modalidad.AMBAS;
    const incluyeAlquiler = modalidad === Modalidad.ALQUILER || modalidad === Modalidad.AMBAS;
    if (dto.precioVenta !== undefined || dto.modalidad !== undefined) {
      datos.precioVenta = incluyeVenta ? (dto.precioVenta ?? actual?.precioVenta ?? null) : null;
    }
    if (dto.precioAlquiler !== undefined || dto.modalidad !== undefined) {
      datos.precioAlquiler = incluyeAlquiler ? (dto.precioAlquiler ?? actual?.precioAlquiler ?? null) : null;
    }

    // Características: se guardan solo las que el tipo admite.
    const esVivienda = tipo !== TipoInmueble.LOCAL;
    const esVilla = tipo === TipoInmueble.VILLA;
    const esLocal = tipo === TipoInmueble.LOCAL;

    datos.habitaciones = esVivienda ? (dto.habitaciones ?? actual?.habitaciones ?? null) : null;
    datos.banos = esVivienda ? (dto.banos ?? actual?.banos ?? null) : null;
    datos.cocinas = esVilla ? (dto.cocinas ?? actual?.cocinas ?? null) : null;
    datos.parcelaM2 = esVilla ? (dto.parcelaM2 ?? actual?.parcelaM2 ?? null) : null;
    datos.urbanizacion = esVilla ? (dto.urbanizacion ?? actual?.urbanizacion ?? null) : null;
    datos.equipamiento = esVilla ? (dto.equipamiento ?? actual?.equipamiento ?? null) : null;
    datos.numeroAccesos = esLocal ? (dto.numeroAccesos ?? actual?.numeroAccesos ?? null) : null;
    datos.acondicionamiento = esLocal ? (dto.acondicionamiento ?? actual?.acondicionamiento ?? null) : null;

    return datos;
  }

  private async oficinaObligatoria(id: number): Promise<Oficina> {
    const oficina = await this.oficinas.findOne({ where: { id } });
    if (!oficina) throw new NotFoundException(`No existe la oficina ${id}`);
    return oficina;
  }
}
