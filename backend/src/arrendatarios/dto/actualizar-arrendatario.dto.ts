import { PartialType } from '@nestjs/swagger';
import { CrearArrendatarioDto } from './crear-arrendatario.dto.js';

export class ActualizarArrendatarioDto extends PartialType(CrearArrendatarioDto) {}
