import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize, IsArray, IsEnum, IsInt, IsNumber, IsOptional, IsPositive,
  IsString, MaxLength, Min, MinLength, ValidateIf,
} from 'class-validator';
import { Acondicionamiento, Disponibilidad, Modalidad, TipoInmueble } from '../../comun/tipos.js';

/**
 * Las características particulares se validan según el tipo (RF-02 de la fase 1):
 * casas y departamentos piden habitaciones/baños, las villas añaden cocinas,
 * parcela, urbanización y equipamiento, y los locales accesos/acondicionamiento.
 */
export class CrearInmuebleDto {
  @ApiProperty({ example: 'INM-026', description: 'Referencia única' })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  referencia: string;

  @ApiProperty({ enum: TipoInmueble })
  @IsEnum(TipoInmueble)
  tipo: TipoInmueble;

  @ApiProperty({ example: 120 })
  @IsNumber()
  @IsPositive()
  superficieM2: number;

  @ApiProperty({ example: 'Cdla. Unioro, calle 2da' })
  @IsString()
  @MaxLength(160)
  direccion: string;

  @ApiProperty({ example: 'Machala' })
  @IsString()
  @MaxLength(80)
  ciudad: string;

  @ApiProperty({ example: 'Machala' })
  @IsString()
  @MaxLength(80)
  canton: string;

  @ApiProperty({ example: 'Unioro' })
  @IsString()
  @MaxLength(80)
  zona: string;

  @ApiPropertyOptional({ example: 'Casa de un piso con jardín frontal.' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ enum: Modalidad })
  @IsEnum(Modalidad)
  modalidad: Modalidad;

  @ApiPropertyOptional({ enum: Disponibilidad, default: Disponibilidad.DISPONIBLE })
  @IsOptional()
  @IsEnum(Disponibilidad)
  disponibilidad?: Disponibilidad;

  @ApiPropertyOptional({ example: 85000, description: 'Obligatorio si la modalidad incluye Venta' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.modalidad === Modalidad.VENTA || dto.modalidad === Modalidad.AMBAS)
  @IsNumber()
  @IsPositive()
  precioVenta?: number;

  @ApiPropertyOptional({ example: 320, description: 'Obligatorio si la modalidad incluye Alquiler' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.modalidad === Modalidad.ALQUILER || dto.modalidad === Modalidad.AMBAS)
  @IsNumber()
  @IsPositive()
  precioAlquiler?: number;

  @ApiProperty({ example: 1, description: 'Propietario del inmueble' })
  @IsInt()
  propietarioId: number;

  @ApiProperty({ example: 1, description: 'Oficina responsable de la gestión' })
  @IsInt()
  oficinaResponsableId: number;

  @ApiPropertyOptional({ example: 1, description: 'Oficina que custodia las llaves' })
  @IsOptional()
  @IsInt()
  oficinaLlavesId?: number;

  // ---- Características por tipo ----

  @ApiPropertyOptional({ example: 3 })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo !== TipoInmueble.LOCAL)
  @IsInt()
  @Min(0)
  habitaciones?: number;

  @ApiPropertyOptional({ example: 2 })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo !== TipoInmueble.LOCAL)
  @IsInt()
  @Min(0)
  banos?: number;

  @ApiPropertyOptional({ example: 1, description: 'Solo villas' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo === TipoInmueble.VILLA)
  @IsInt()
  @Min(1)
  cocinas?: number;

  @ApiPropertyOptional({ example: 400, description: 'Solo villas' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo === TipoInmueble.VILLA)
  @IsNumber()
  @IsPositive()
  parcelaM2?: number;

  @ApiPropertyOptional({ example: 'Los Almendros', description: 'Solo villas' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo === TipoInmueble.VILLA)
  @IsString()
  @MaxLength(120)
  urbanizacion?: string;

  @ApiPropertyOptional({ example: ['Piscina', 'Garaje doble'], description: 'Solo villas' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(15)
  equipamiento?: string[];

  @ApiPropertyOptional({ example: 2, description: 'Solo locales comerciales' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo === TipoInmueble.LOCAL)
  @IsInt()
  @Min(1)
  numeroAccesos?: number;

  @ApiPropertyOptional({ enum: Acondicionamiento, description: 'Solo locales comerciales' })
  @ValidateIf((dto: CrearInmuebleDto) => dto.tipo === TipoInmueble.LOCAL)
  @IsEnum(Acondicionamiento)
  acondicionamiento?: Acondicionamiento;
}
