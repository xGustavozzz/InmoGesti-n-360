import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaginacionDto } from '../../comun/dto/paginacion.dto.js';
import { Disponibilidad, Modalidad, TipoInmueble } from '../../comun/tipos.js';

const aNumero = () => Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)));
const aBooleano = () => Transform(({ value }) => value === true || value === 'true');

/** Búsqueda avanzada de inmuebles (RF-13 y consultas 13.1.1 / 13.1.6). */
export class FiltroInmueblesDto extends PaginacionDto {
  @ApiPropertyOptional({ description: 'Busca en referencia, dirección, zona, ciudad o descripción' })
  @IsOptional()
  @IsString()
  buscar?: string;

  @ApiPropertyOptional({ enum: TipoInmueble })
  @IsOptional()
  @IsEnum(TipoInmueble)
  tipo?: TipoInmueble;

  @ApiPropertyOptional({ enum: Modalidad })
  @IsOptional()
  @IsEnum(Modalidad)
  modalidad?: Modalidad;

  @ApiPropertyOptional({ enum: Disponibilidad })
  @IsOptional()
  @IsEnum(Disponibilidad)
  disponibilidad?: Disponibilidad;

  @ApiPropertyOptional({ example: 'Machala' })
  @IsOptional()
  @IsString()
  ciudad?: string;

  @ApiPropertyOptional({ example: 'Machala' })
  @IsOptional()
  @IsString()
  canton?: string;

  @ApiPropertyOptional({ example: 'Unioro' })
  @IsOptional()
  @IsString()
  zona?: string;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  precioMin?: number;

  @ApiPropertyOptional({ example: 1500 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  precioMax?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  superficieMin?: number;

  @ApiPropertyOptional({ example: 250 })
  @IsOptional()
  @aNumero()
  @IsNumber()
  @Min(0)
  superficieMax?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @aNumero()
  @IsInt()
  @Min(0)
  habitacionesMin?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @aNumero()
  @IsInt()
  propietarioId?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @aNumero()
  @IsInt()
  oficinaId?: number;

  @ApiPropertyOptional({ description: 'true devuelve solo los inmuebles sin contrato activo' })
  @IsOptional()
  @aBooleano()
  @IsBoolean()
  soloDisponibles?: boolean;
}
