import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';
import { EstadoContrato } from '../../comun/tipos.js';

const aEntero = () => Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)));

export class FiltroContratosDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca por código, referencia del inmueble o nombre del arrendatario' })
  @IsOptional()
  @IsString()
  buscar?: string;

  @ApiPropertyOptional({ enum: EstadoContrato })
  @IsOptional()
  @IsEnum(EstadoContrato)
  estado?: EstadoContrato;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  inmuebleId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  arrendatarioId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  propietarioId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @aEntero()
  @IsInt()
  oficinaId?: number;

  @ApiPropertyOptional({ example: '2026-01-01', description: 'Contratos vigentes desde esta fecha' })
  @IsOptional()
  @IsDateString()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  hasta?: string;

  @ApiPropertyOptional({ example: 30, description: 'Contratos activos que vencen dentro de N días' })
  @IsOptional()
  @aEntero()
  @IsInt()
  @Min(1)
  vencenEnDias?: number;

  @ApiPropertyOptional({ description: 'true devuelve solo contratos con cuotas vencidas' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  conMora?: boolean;
}
