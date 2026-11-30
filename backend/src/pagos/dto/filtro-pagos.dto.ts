import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, Matches } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';
import { EstadoPago } from '../../comun/tipos.js';

const aEntero = () => Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)));

export class FiltroPagosDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca por código de pago, código de contrato o comprobante' })
  @IsOptional()
  @IsString()
  buscar?: string;

  @ApiPropertyOptional({ enum: EstadoPago })
  @IsOptional()
  @IsEnum(EstadoPago)
  estado?: EstadoPago;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  contratoId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  arrendatarioId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  inmuebleId?: number;

  @ApiPropertyOptional({ example: '2026-11', description: 'Período facturado (YYYY-MM)' })
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'El período debe tener formato YYYY-MM' })
  periodo?: string;

  @ApiPropertyOptional({ example: '2026-01-01', description: 'Vencimiento desde' })
  @IsOptional()
  @IsDateString()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'Vencimiento hasta' })
  @IsOptional()
  @IsDateString()
  hasta?: string;

  @ApiPropertyOptional({ description: 'true devuelve solo las cuotas con saldo y vencimiento pasado' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  soloMora?: boolean;
}
