import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';

export class FiltroPropietariosDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca en identificación, nombres, apellidos o correo' })
  @IsOptional()
  @IsString()
  buscar?: string;
}
