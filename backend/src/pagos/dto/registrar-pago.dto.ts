import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';
import { MetodoPago } from '../../comun/tipos.js';

export class RegistrarPagoDto {
  @ApiProperty({ example: 320, description: 'Valor abonado; puede ser parcial' })
  @IsNumber()
  @IsPositive()
  valor: number;

  @ApiProperty({ enum: MetodoPago })
  @IsEnum(MetodoPago)
  metodo: MetodoPago;

  @ApiPropertyOptional({ example: '2026-12-03', description: 'Fecha del abono; por omisión, hoy' })
  @IsOptional()
  @IsDateString()
  fechaPago?: string;

  @ApiPropertyOptional({ example: 'TRF-99120' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  comprobante?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;
}
