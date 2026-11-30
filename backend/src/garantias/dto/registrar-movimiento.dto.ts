import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { TipoMovimientoGarantia } from '../../comun/tipos.js';

export class RegistrarMovimientoDto {
  @ApiProperty({
    enum: [TipoMovimientoGarantia.DESCUENTO, TipoMovimientoGarantia.DEVOLUCION],
    description: 'La recepción se registra automáticamente al crear el contrato',
  })
  @IsEnum(TipoMovimientoGarantia)
  tipo: TipoMovimientoGarantia;

  @ApiProperty({ example: 80 })
  @IsNumber()
  @IsPositive()
  valor: number;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'Por omisión, hoy' })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiPropertyOptional({ example: 'Reparación de la puerta principal.' })
  @IsOptional()
  @IsString()
  motivo?: string;
}
