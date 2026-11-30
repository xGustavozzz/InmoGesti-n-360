import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare, hash } from 'bcryptjs';

import { Usuario } from './entities/usuario.entity.js';
import { Arrendatario } from '../arrendatarios/entities/arrendatario.entity.js';
import { RolUsuario } from '../comun/tipos.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { CambiarPasswordDto } from './dto/cambiar-password.dto.js';

const RONDAS_BCRYPT = 10;

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario) private readonly repo: Repository<Usuario>,
    @InjectRepository(Arrendatario) private readonly arrendatarios: Repository<Arrendatario>,
  ) {}

  listar(): Promise<Usuario[]> {
    return this.repo.find({ relations: { arrendatario: true }, order: { rol: 'ASC', nombres: 'ASC' } });
  }

  buscarPorId(id: number): Promise<Usuario | null> {
    return this.repo.findOne({ where: { id }, relations: { arrendatario: true } });
  }

  async obtener(id: number): Promise<Usuario> {
    const usuario = await this.buscarPorId(id);
    if (!usuario) throw new NotFoundException(`No existe el usuario ${id}`);
    return usuario;
  }

  /** Incluye el hash (columna con `select: false`); solo para el flujo de login. */
  buscarPorEmailConHash(email: string): Promise<Usuario | null> {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .leftJoinAndSelect('u.arrendatario', 'a')
      .where('LOWER(u.email) = LOWER(:email)', { email })
      .getOne();
  }

  async crear(dto: CrearUsuarioDto): Promise<Usuario> {
    await this.verificarEmailLibre(dto.email);
    const arrendatario = await this.resolverArrendatario(dto.rol, dto.arrendatarioId);

    const usuario = this.repo.create({
      email: dto.email.toLowerCase(),
      nombres: dto.nombres,
      rol: dto.rol,
      activo: dto.activo ?? true,
      passwordHash: await hash(dto.password, RONDAS_BCRYPT),
      arrendatario,
    });

    const guardado = await this.repo.save(usuario);
    return this.obtener(guardado.id);
  }

  async actualizar(id: number, dto: ActualizarUsuarioDto): Promise<Usuario> {
    const usuario = await this.obtener(id);

    if (dto.email && dto.email.toLowerCase() !== usuario.email) {
      await this.verificarEmailLibre(dto.email);
      usuario.email = dto.email.toLowerCase();
    }
    if (dto.nombres !== undefined) usuario.nombres = dto.nombres;
    if (dto.activo !== undefined) usuario.activo = dto.activo;
    if (dto.password) usuario.passwordHash = await hash(dto.password, RONDAS_BCRYPT);

    const rol = dto.rol ?? usuario.rol;
    if (dto.rol !== undefined || dto.arrendatarioId !== undefined) {
      usuario.rol = rol;
      usuario.arrendatario = await this.resolverArrendatario(
        rol,
        dto.arrendatarioId ?? usuario.arrendatario?.id,
        usuario.id,
      );
    }

    await this.repo.save(usuario);
    return this.obtener(id);
  }

  async cambiarPassword(id: number, dto: CambiarPasswordDto): Promise<{ mensaje: string }> {
    const usuario = await this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.id = :id', { id })
      .getOne();
    if (!usuario) throw new NotFoundException(`No existe el usuario ${id}`);

    if (!(await compare(dto.passwordActual, usuario.passwordHash))) {
      throw new UnauthorizedException('La contraseña actual no es correcta');
    }

    await this.repo.update(id, { passwordHash: await hash(dto.passwordNueva, RONDAS_BCRYPT) });
    return { mensaje: 'Contraseña actualizada' };
  }

  /** Desactivación lógica: nunca se borra una cuenta con historial de operaciones. */
  async desactivar(id: number): Promise<Usuario> {
    const usuario = await this.obtener(id);
    usuario.activo = false;
    await this.repo.save(usuario);
    return this.obtener(id);
  }

  private async verificarEmailLibre(email: string): Promise<void> {
    const existe = await this.repo.findOne({ where: { email: email.toLowerCase() } });
    if (existe) throw new ConflictException(`El correo ${email} ya está registrado`);
  }

  /** Un usuario Arrendatario debe apuntar a una ficha; los demás roles, a ninguna. */
  private async resolverArrendatario(
    rol: RolUsuario,
    arrendatarioId?: number,
    usuarioIdActual?: number,
  ): Promise<Arrendatario | null> {
    if (rol !== RolUsuario.ARRENDATARIO) return null;
    if (!arrendatarioId) throw new BadRequestException('Un usuario con rol Arrendatario requiere arrendatarioId');

    const ficha = await this.arrendatarios.findOne({ where: { id: arrendatarioId }, relations: { usuario: true } });
    if (!ficha) throw new NotFoundException(`No existe el arrendatario ${arrendatarioId}`);
    if (ficha.usuario && ficha.usuario.id !== usuarioIdActual) {
      throw new ConflictException('Ese arrendatario ya tiene una cuenta asociada');
    }
    return ficha;
  }
}
