import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolUsuario } from '../../comun/tipos.js';
import { CLAVE_ROLES } from '../../comun/decoradores/roles.decorator.js';
import type { UsuarioAutenticado } from '../interfaces/usuario-autenticado.js';

/** Autorización por rol. Sin @Roles() el endpoint queda abierto a cualquier autenticado. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const permitidos = this.reflector.getAllAndOverride<RolUsuario[]>(CLAVE_ROLES, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);
    if (!permitidos || permitidos.length === 0) return true;

    const peticion = contexto.switchToHttp().getRequest<{ user?: UsuarioAutenticado }>();
    const usuario = peticion.user;
    if (!usuario || !permitidos.includes(usuario.rol)) {
      throw new ForbiddenException('Su rol no tiene permiso para esta operación');
    }
    return true;
  }
}
