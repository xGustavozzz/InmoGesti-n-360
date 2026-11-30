import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString, Matches } from 'class-validator';

export class CrearVisitaDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  inmuebleId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  clienteId: number;

  @ApiProperty({ example: '2026-12-15' })
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @ApiProperty({ example: '10:00', description: 'Hora en formato HH:mm' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'La hora debe tener formato HH:mm' })
  hora: string;

  @ApiPropertyOptional({ example: 'El cliente pidió ver también el patio.' })
  @IsOptional()
  @IsString()
  comentario?: string;
}
