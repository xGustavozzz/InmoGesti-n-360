import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Arrendatario } from './entities/arrendatario.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { CrearArrendatarioDto } from './dto/crear-arrendatario.dto.js';
import { ActualizarArrendatarioDto } from './dto/actualizar-arrendatario.dto.js';
import { FiltroArrendatariosDto } from './dto/filtro-arrendatarios.dto.js';
import { campoOrden, paginar, RespuestaPaginada } from '../comun/interfaces/respuesta-paginada.js';
import { EstadoArrendatario, EstadoContrato } from '../comun/tipos.js';

const ORDENABLES = ['apellidos', 'nombres', 'identificacion', 'estado', 'id'];

@Injectable()
export class ArrendatariosService {
  constructor(
    @InjectRepository(Arrendatario) private readonly repo: Repository<Arrendatario>,
    @InjectRepository(Contrato) private readonly contratos: Repository<Contrato>,
  ) {}

  async listar(filtro: FiltroArrendatariosDto): Promise<RespuestaPaginada<Arrendatario>> {
    const consulta = this.repo
      .createQueryBuilder('a')
      .loadRelationIdAndMap('a.contratosIds', 'a.contratos');

    if (filtro.buscar) {
      consulta.andWhere(
        '(a.identificacion ILIKE :b OR a.nombres ILIKE :b OR a.apellidos ILIKE :b OR a.email ILIKE :b OR a.ocupacion ILIKE :b)',
        { b: `%${filtro.buscar}%` },
      );
    }
    if (filtro.estado) consulta.andWhere('a.estado = :estado', { estado: filtro.estado });
    if (filtro.conContratoActivo) {
      consulta.andWhere(
        `EXISTS (SELECT 1 FROM contratos c WHERE c."arrendatarioId" = a.id AND c.estado = :activo AND c."eliminadoEn" IS NULL)`,
        { activo: EstadoContrato.ACTIVO },
      );
    }

    consulta
      .orderBy(`a.${campoOrden(filtro.ordenarPor, ORDENABLES, 'apellidos')}`, filtro.direccion)
      .skip(filtro.salto)
      .take(filtro.limite);

    const [datos, total] = await consulta.getManyAndCount();
    return paginar(datos, total, filtro.pagina, filtro.limite);
  }

  catalogo(): Promise<Arrendatario[]> {
    return this.repo.find({
      where: { estado: EstadoArrendatario.ACTIVO },
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
  }

  async obtener(id: number): Promise<Arrendatario> {
    const arrendatario = await this.repo.findOne({ where: { id }, relations: { contratos: true, usuario: true } });
    if (!arrendatario) throw new NotFoundException(`No existe el arrendatario ${id}`);
    return arrendatario;
  }

  /** Historial completo de arrendamientos de una persona (consulta 13.1.3). */
  async historial(id: number): Promise<Contrato[]> {
    await this.obtener(id);
    return this.contratos.find({
      where: { arrendatario: { id } },
      order: { fechaInicio: 'DESC' },
    });
  }

  async crear(dto: CrearArrendatarioDto): Promise<Arrendatario> {
    await this.verificarIdentificacionLibre(dto.identificacion);
    return this.repo.save(
      this.repo.create({
        ...dto,
        email: dto.email ?? null,
        direccion: dto.direccion ?? null,
        ocupacion: dto.ocupacion ?? null,
        referencias: dto.referencias ?? null,
        estado: dto.estado ?? EstadoArrendatario.ACTIVO,
      }),
    );
  }

  async actualizar(id: number, dto: ActualizarArrendatarioDto): Promise<Arrendatario> {
    const arrendatario = await this.repo.findOne({ where: { id } });
    if (!arrendatario) throw new NotFoundException(`No existe el arrendatario ${id}`);

    if (dto.identificacion && dto.identificacion !== arrendatario.identificacion) {
      await this.verificarIdentificacionLibre(dto.identificacion);
    }
    Object.assign(arrendatario, dto);
    return this.repo.save(arrendatario);
  }

  /**
   * Con contratos registrados pasa a estado Inactivo en lugar de eliminarse,
   * porque los pagos y garantías deben seguir siendo consultables.
   */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const arrendatario = await this.repo.findOne({ where: { id }, relations: { contratos: true } });
    if (!arrendatario) throw new NotFoundException(`No existe el arrendatario ${id}`);

    const activos = arrendatario.contratos.filter((c) => c.estado === EstadoContrato.ACTIVO).length;
    if (activos > 0) {
      throw new BadRequestException(`No se puede dar de baja: tiene ${activos} contrato(s) activo(s)`);
    }

    if (arrendatario.contratos.length > 0) {
      await this.repo.update(id, { estado: EstadoArrendatario.INACTIVO });
      return { mensaje: `Tiene ${arrendatario.contratos.length} contrato(s) en su historial: se marcó como Inactivo` };
    }

    await this.repo.delete(id);
    return { mensaje: 'Arrendatario eliminado' };
  }

  private async verificarIdentificacionLibre(identificacion: string): Promise<void> {
    const existe = await this.repo.findOne({ where: { identificacion } });
    if (existe) throw new ConflictException(`La identificación ${identificacion} ya está registrada`);
  }
}
