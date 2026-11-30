import { PartialType } from '@nestjs/swagger';
import { CrearOficinaDto } from './crear-oficina.dto.js';

export class ActualizarOficinaDto extends PartialType(CrearOficinaDto) {}
