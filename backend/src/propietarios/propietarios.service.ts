import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Propietario } from './entities/propietario.entity.js';
import { CrearPropietarioDto } from './dto/crear-propietario.dto.js';
import { ActualizarPropietarioDto } from './dto/actualizar-propietario.dto.js';
import { FiltroPropietariosDto } from './dto/filtro-propietarios.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';

const ORDENABLES = ['apellidos', 'nombres', 'identificacion', 'id'];

@Injectable()
export class PropietariosService {
  constructor(@InjectRepository(Propietario) private readonly repo: Repository<Propietario>) {}

  async listar(filtro: FiltroPropietariosDto): Promise<RespuestaPaginada<Propietario>> {
    const consulta = this.repo
      .createQueryBuilder('p')
      // TypeORM 1.x no expone loadRelationCountAndMap: se mapean los ids y el
      // frontend usa su longitud para mostrar cuántos inmuebles administra.
      .loadRelationIdAndMap('p.inmueblesIds', 'p.inmuebles');

    if (filtro.buscar) {
      consulta.andWhere(
        '(p.identificacion ILIKE :b OR p.nombres ILIKE :b OR p.apellidos ILIKE :b OR p.email ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }

    consulta
      .orderBy(`p.${campoOrden(filtro.ordenarPor, ORDENABLES, 'apellidos')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  catalogo(): Promise<Propietario[]> {
    return this.repo.find({ order: { apellidos: 'ASC', nombres: 'ASC' } });
  }

  async obtener(id: number): Promise<Propietario> {
    const propietario = await this.repo.findOne({ where: { id }, relations: { inmuebles: true } });
    if (!propietario) throw new NotFoundException(`No existe el propietario ${id}`);
    return propietario;
  }

  async crear(dto: CrearPropietarioDto): Promise<Propietario> {
    await this.verificarIdentificacionLibre(dto.identificacion);
    return this.repo.save(
      this.repo.create({ ...dto, email: dto.email ?? null, direccion: dto.direccion ?? null }),
    );
  }

  async actualizar(id: number, dto: ActualizarPropietarioDto): Promise<Propietario> {
    const propietario = await this.repo.findOne({ where: { id } });
    if (!propietario) throw new NotFoundException(`No existe el propietario ${id}`);

    if (dto.identificacion && dto.identificacion !== propietario.identificacion) {
      await this.verificarIdentificacionLibre(dto.identificacion);
    }
    Object.assign(propietario, dto);
    return this.repo.save(propietario);
  }

  /** No se elimina un propietario con inmuebles o contratos registrados. */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const propietario = await this.repo.findOne({
      where: { id },
      relations: { inmuebles: true, contratos: true },
    });
    if (!propietario) throw new NotFoundException(`No existe el propietario ${id}`);

    if (propietario.inmuebles.length > 0 || propietario.contratos.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar: tiene ${propietario.inmuebles.length} inmueble(s) y ${propietario.contratos.length} contrato(s) asociados`,
      );
    }

    await this.repo.delete(id);
    return { mensaje: 'Propietario eliminado' };
  }

  private async verificarIdentificacionLibre(identificacion: string): Promise<void> {
    const existe = await this.repo.findOne({ where: { identificacion } });
    if (existe) throw new ConflictException(`La identificación ${identificacion} ya está registrada`);
  }
}
