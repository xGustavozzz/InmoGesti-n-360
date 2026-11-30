import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../tipos.js';

export const CLAVE_ROLES = 'rolesPermitidos';

/** Restringe un endpoint a los roles indicados (RF-21). */
export const Roles = (...roles: RolUsuario[]) => SetMetadata(CLAVE_ROLES, roles);
