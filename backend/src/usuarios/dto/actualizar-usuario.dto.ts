import { PartialType } from '@nestjs/swagger';
import { CrearUsuarioDto } from './crear-usuario.dto.js';

export class ActualizarUsuarioDto extends PartialType(CrearUsuarioDto) {}
