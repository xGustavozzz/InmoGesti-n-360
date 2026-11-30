import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { Disponibilidad } from '../../comun/tipos.js';

export class CambiarDisponibilidadDto {
  @ApiProperty({ enum: Disponibilidad })
  @IsEnum(Disponibilidad)
  disponibilidad: Disponibilidad;
}
