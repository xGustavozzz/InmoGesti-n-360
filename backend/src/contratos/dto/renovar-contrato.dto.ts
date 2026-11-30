import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class RenovarContratoDto {
  @ApiProperty({ example: '2028-01-01', description: 'Debe ser posterior a la fecha de fin del contrato actual' })
  @IsDateString()
  fechaInicio: string;

  @ApiProperty({ example: '2028-12-31' })
  @IsDateString()
  fechaFin: string;

  @ApiPropertyOptional({ example: 340, description: 'Nuevo canon; por omisión se mantiene el vigente' })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  canonMensual?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;
}
