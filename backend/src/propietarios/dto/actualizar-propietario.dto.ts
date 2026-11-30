import { PartialType } from '@nestjs/swagger';
import { CrearPropietarioDto } from './crear-propietario.dto.js';

export class ActualizarPropietarioDto extends PartialType(CrearPropietarioDto) {}
