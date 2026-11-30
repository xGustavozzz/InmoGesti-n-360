import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';

import { UsuariosService } from '../usuarios/usuarios.service.js';
import { LoginDto } from './dto/login.dto.js';
import { CargaUtilJwt, UsuarioAutenticado } from './interfaces/usuario-autenticado.js';

export interface RespuestaLogin {
  token: string;
  usuario: UsuarioAutenticado;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Verifica credenciales y emite el token (RF-21).
   * El mensaje de error es el mismo para correo inexistente y contraseña
   * incorrecta, para no revelar qué cuentas existen.
   */
  async login(dto: LoginDto): Promise<RespuestaLogin> {
    const usuario = await this.usuarios.buscarPorEmailConHash(dto.email);
    if (!usuario || !(await compare(dto.password, usuario.passwordHash))) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }
    if (!usuario.activo) {
      throw new UnauthorizedException('La cuenta está desactivada');
    }

    const autenticado: UsuarioAutenticado = {
      id: usuario.id,
      email: usuario.email,
      nombres: usuario.nombres,
      rol: usuario.rol,
      arrendatarioId: usuario.arrendatario?.id ?? null,
    };

    const carga: CargaUtilJwt = {
      sub: autenticado.id,
      email: autenticado.email,
      nombres: autenticado.nombres,
      rol: autenticado.rol,
      arrendatarioId: autenticado.arrendatarioId,
    };

    return { token: await this.jwt.signAsync(carga), usuario: autenticado };
  }

  /** Devuelve el perfil del portador del token. */
  perfil(usuario: UsuarioAutenticado): UsuarioAutenticado {
    return usuario;
  }
}
