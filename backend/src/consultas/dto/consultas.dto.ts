import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

const aNumero = () => Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)));

/** Consulta 1: casas disponibles por ciudad y rango de precios. */
export class CasasDisponiblesDto {
  @ApiPropertyOptional({ example: 'Machala' })
  @IsOptional()
  @IsString()
  ciudad?: string;

  @ApiPropertyOptional({ example: 50000 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  precioMin?: number;

  @ApiPropertyOptional({ example: 150000 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  precioMax?: number;
}

/** Consultas 5 y 9: requieren un rango de fechas. */
export class RangoFechasDto {
  @ApiPropertyOptional({ example: '2026-01-01', description: 'Por omisión, inicio del año en curso' })
  @IsOptional()
  @IsDateString()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'Por omisión, hoy' })
  @IsOptional()
  @IsDateString()
  hasta?: string;
}

/** Consulta 3: contratos próximos a vencer. */
export class DiasDto {
  @ApiPropertyOptional({ example: 30, default: 30 })
  @IsOptional()
  @aNumero()
  @IsInt()
  @Min(1)
  dias?: number;
}
