import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cliente } from './entities/cliente.entity.js';
import { CrearClienteDto } from './dto/crear-cliente.dto.js';
import { ActualizarClienteDto } from './dto/actualizar-cliente.dto.js';
import { FiltroClientesDto } from './dto/filtro-clientes.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';

const ORDENABLES = ['apellidos', 'nombres', 'identificacion', 'id'];

@Injectable()
export class ClientesService {
  constructor(@InjectRepository(Cliente) private readonly repo: Repository<Cliente>) {}

  async listar(filtro: FiltroClientesDto): Promise<RespuestaPaginada<Cliente>> {
    const consulta = this.repo
      .createQueryBuilder('c')
      .loadRelationIdAndMap('c.visitasIds', 'c.visitas');

    if (filtro.buscar) {
      consulta.andWhere(
        '(c.identificacion ILIKE :b OR c.nombres ILIKE :b OR c.apellidos ILIKE :b OR c.email ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }

    consulta
      .orderBy(`c.${campoOrden(filtro.ordenarPor, ORDENABLES, 'apellidos')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  catalogo(): Promise<Cliente[]> {
    return this.repo.find({ order: { apellidos: 'ASC', nombres: 'ASC' } });
  }

  async obtener(id: number): Promise<Cliente> {
    const cliente = await this.repo.findOne({ where: { id }, relations: { visitas: true } });
    if (!cliente) throw new NotFoundException(`No existe el cliente ${id}`);
    return cliente;
  }

  async crear(dto: CrearClienteDto): Promise<Cliente> {
    await this.verificarIdentificacionLibre(dto.identificacion);
    return this.repo.save(this.repo.create({ ...dto, email: dto.email ?? null }));
  }

  async actualizar(id: number, dto: ActualizarClienteDto): Promise<Cliente> {
    const cliente = await this.repo.findOne({ where: { id } });
    if (!cliente) throw new NotFoundException(`No existe el cliente ${id}`);

    if (dto.identificacion && dto.identificacion !== cliente.identificacion) {
      await this.verificarIdentificacionLibre(dto.identificacion);
    }
    Object.assign(cliente, dto);
    return this.repo.save(cliente);
  }

  /** No se elimina un cliente con visitas registradas: se perdería el historial. */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const cliente = await this.repo.findOne({ where: { id }, relations: { visitas: true } });
    if (!cliente) throw new NotFoundException(`No existe el cliente ${id}`);

    if (cliente.visitas.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar: el cliente tiene ${cliente.visitas.length} visita(s) registrada(s)`,
      );
    }

    await this.repo.delete(id);
    return { mensaje: 'Cliente eliminado' };
  }

  private async verificarIdentificacionLibre(identificacion: string): Promise<void> {
    const existe = await this.repo.findOne({ where: { identificacion } });
    if (existe) throw new ConflictException(`La identificación ${identificacion} ya está registrada`);
  }
}
