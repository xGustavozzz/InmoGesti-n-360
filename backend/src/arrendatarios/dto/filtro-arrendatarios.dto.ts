import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';
import { EstadoArrendatario } from '../../comun/tipos.js';

export class FiltroArrendatariosDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca en identificación, nombres, apellidos, correo u ocupación' })
  @IsOptional()
  @IsString()
  buscar?: string;

  @ApiPropertyOptional({ enum: EstadoArrendatario })
  @IsOptional()
  @IsEnum(EstadoArrendatario)
  estado?: EstadoArrendatario;

  @ApiPropertyOptional({ description: 'true devuelve solo arrendatarios con contrato activo' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  conContratoActivo?: boolean;
}
