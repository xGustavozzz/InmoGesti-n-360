import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class FinalizarContratoDto {
  @ApiPropertyOptional({ example: '2026-12-31', description: 'Fecha efectiva de terminación; por omisión, hoy' })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiPropertyOptional({ example: 80, description: 'Descuento a aplicar sobre la garantía' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  descuentoGarantia?: number;

  @ApiPropertyOptional({ example: 'Reparación de la puerta principal.' })
  @IsOptional()
  @IsString()
  motivoDescuento?: string;

  @ApiPropertyOptional({ default: true, description: 'Devolver el saldo restante de la garantía' })
  @IsOptional()
  devolverSaldo?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;
}
