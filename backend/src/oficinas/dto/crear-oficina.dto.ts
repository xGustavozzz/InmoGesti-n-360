import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CrearOficinaDto {
  @ApiProperty({ example: 'InmoGestión 360 · Machala Centro' })
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  nombre: string;

  @ApiProperty({ example: 'Machala' })
  @IsString()
  @MaxLength(80)
  canton: string;

  @ApiProperty({ example: 'El Oro' })
  @IsString()
  @MaxLength(80)
  ciudad: string;

  @ApiProperty({ example: 'Av. 25 de Junio y Bolívar' })
  @IsString()
  @MaxLength(160)
  direccion: string;

  @ApiProperty({ example: '07-293-1000' })
  @IsString()
  @MaxLength(30)
  telefono: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}
