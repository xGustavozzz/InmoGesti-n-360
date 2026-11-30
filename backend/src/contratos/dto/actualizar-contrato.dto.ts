import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Sobre un contrato ya creado solo se editan los datos que no afectan al
 * dinero ya registrado: el canon y las fechas se cambian con una renovación.
 */
export class ActualizarContratoDto {
  @ApiPropertyOptional({ example: '2027-12-31', description: 'Solo se permite extender la fecha de fin' })
  @IsOptional()
  @IsDateString()
  fechaFin?: string;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 28 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  diaVencimiento?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  condiciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;
}
