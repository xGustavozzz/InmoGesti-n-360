import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';

export class FiltroOficinasDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca en nombre, cantón, ciudad o dirección' })
  @IsOptional()
  @IsString()
  buscar?: string;

  @ApiPropertyOptional({ example: 'Machala' })
  @IsOptional()
  @IsString()
  canton?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  activa?: boolean;
}
