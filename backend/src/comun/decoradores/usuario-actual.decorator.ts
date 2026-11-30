import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UsuarioAutenticado } from '../../auth/interfaces/usuario-autenticado.js';

/** Inyecta el usuario resuelto desde el token en el parámetro del controlador. */
export const UsuarioActual = createParamDecorator(
  (propiedad: keyof UsuarioAutenticado | undefined, contexto: ExecutionContext) => {
    const peticion = contexto.switchToHttp().getRequest<{ user: UsuarioAutenticado }>();
    return propiedad ? peticion.user?.[propiedad] : peticion.user;
  },
);
