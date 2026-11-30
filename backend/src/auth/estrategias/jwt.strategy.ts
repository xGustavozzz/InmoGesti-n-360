import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { CargaUtilJwt, UsuarioAutenticado } from '../interfaces/usuario-autenticado.js';
import { UsuariosService } from '../../usuarios/usuarios.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly usuarios: UsuariosService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET') ?? 'secreto-de-desarrollo',
    });
  }

  /** Se ejecuta tras verificar la firma: confirma que la cuenta siga activa. */
  async validate(carga: CargaUtilJwt): Promise<UsuarioAutenticado> {
    const usuario = await this.usuarios.buscarPorId(carga.sub);
    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('La cuenta no existe o está desactivada');
    }
    return {
      id: usuario.id,
      email: usuario.email,
      nombres: usuario.nombres,
      rol: usuario.rol,
      arrendatarioId: usuario.arrendatario?.id ?? null,
    };
  }
}
