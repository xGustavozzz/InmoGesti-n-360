import { PartialType } from '@nestjs/swagger';
import { CrearInmuebleDto } from './crear-inmueble.dto.js';

/**
 * Las validaciones condicionales por tipo del DTO de creación se mantienen:
 * si se cambia el tipo hay que enviar también sus características.
 */
export class ActualizarInmuebleDto extends PartialType(CrearInmuebleDto) {}
