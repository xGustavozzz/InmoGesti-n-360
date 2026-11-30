import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CrearVisitaDto } from './crear-visita.dto.js';
import { EstadoVisita } from '../../comun/tipos.js';

export class ActualizarVisitaDto extends PartialType(CrearVisitaDto) {
  @ApiPropertyOptional({ enum: EstadoVisita })
  @IsOptional()
  @IsEnum(EstadoVisita)
  estado?: EstadoVisita;
}
