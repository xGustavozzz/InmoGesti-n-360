import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class ActualizarImagenDto {
  @ApiPropertyOptional({ description: 'Marcar como fotografía principal del inmueble' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  esPrincipal?: boolean;

  @ApiPropertyOptional({ example: 2, description: 'Posición en la galería' })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(0)
  orden?: number;
}
