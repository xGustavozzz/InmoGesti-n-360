import { PartialType } from '@nestjs/swagger';
import { CrearClienteDto } from './crear-cliente.dto.js';

export class ActualizarClienteDto extends PartialType(CrearClienteDto) {}
