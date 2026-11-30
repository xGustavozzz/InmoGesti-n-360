import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Oficina } from './entities/oficina.entity.js';
import { CrearOficinaDto } from './dto/crear-oficina.dto.js';
import { ActualizarOficinaDto } from './dto/actualizar-oficina.dto.js';
import { FiltroOficinasDto } from './dto/filtro-oficinas.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';

const ORDENABLES = ['nombre', 'canton', 'ciudad', 'id'];

@Injectable()
export class OficinasService {
  constructor(@InjectRepository(Oficina) private readonly repo: Repository<Oficina>) {}

  async listar(filtro: FiltroOficinasDto): Promise<RespuestaPaginada<Oficina>> {
    const consulta = this.repo.createQueryBuilder('o');

    if (filtro.buscar) {
      consulta.andWhere(
        '(o.nombre ILIKE :b OR o.canton ILIKE :b OR o.ciudad ILIKE :b OR o.direccion ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }
    if (filtro.canton) consulta.andWhere('o.canton ILIKE :canton', { canton: filtro.canton });
    if (filtro.activa !== undefined) consulta.andWhere('o.activa = :activa', { activa: filtro.activa });

    consulta
      .orderBy(`o.${campoOrden(filtro.ordenarPor, ORDENABLES, 'nombre')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  /** Catálogo ligero para los selectores del frontend. */
  catalogo(): Promise<Oficina[]> {
    return this.repo.find({ where: { activa: true }, order: { nombre: 'ASC' } });
  }

  async obtener(id: number): Promise<Oficina> {
    const oficina = await this.repo.findOne({ where: { id } });
    if (!oficina) throw new NotFoundException(`No existe la oficina ${id}`);
    return oficina;
  }

  async crear(dto: CrearOficinaDto): Promise<Oficina> {
    const existe = await this.repo.findOne({ where: { nombre: dto.nombre } });
    if (existe) throw new ConflictException(`Ya existe una oficina llamada "${dto.nombre}"`);
    return this.repo.save(this.repo.create({ ...dto, activa: dto.activa ?? true }));
  }

  async actualizar(id: number, dto: ActualizarOficinaDto): Promise<Oficina> {
    const oficina = await this.obtener(id);
    if (dto.nombre && dto.nombre !== oficina.nombre) {
      const existe = await this.repo.findOne({ where: { nombre: dto.nombre } });
      if (existe) throw new ConflictException(`Ya existe una oficina llamada "${dto.nombre}"`);
    }
    Object.assign(oficina, dto);
    return this.repo.save(oficina);
  }

  /**
   * Una oficina con inmuebles o contratos asociados no se elimina: se desactiva,
   * para no perder la trazabilidad del historial (regla 13.2).
   */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const oficina = await this.repo.findOne({
      where: { id },
      relations: { inmueblesResponsable: true, contratos: true },
    });
    if (!oficina) throw new NotFoundException(`No existe la oficina ${id}`);

    const referencias = oficina.inmueblesResponsable.length + oficina.contratos.length;
    if (referencias > 0) {
      if (!oficina.activa) {
        throw new BadRequestException('La oficina tiene registros asociados y ya está desactivada');
      }
      await this.repo.update(id, { activa: false });
      return { mensaje: `La oficina tiene ${referencias} registro(s) asociado(s): se desactivó en lugar de eliminarse` };
    }

    await this.repo.delete(id);
    return { mensaje: 'Oficina eliminada' };
  }
}
