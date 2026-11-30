import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { EstadoArrendatario } from '../../comun/tipos.js';

export class CrearArrendatarioDto {
  @ApiProperty({ example: '0705554433', description: 'Cédula o RUC; debe ser única' })
  @IsString()
  @Matches(/^\d{10}(\d{3})?$/, { message: 'La identificación debe tener 10 dígitos (cédula) o 13 (RUC)' })
  identificacion: string;

  @ApiProperty({ example: 'Andrea Carolina' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nombres: string;

  @ApiProperty({ example: 'Mendoza Castro' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidos: string;

  @ApiProperty({ example: '099-800-1122' })
  @IsString()
  @MaxLength(30)
  telefono: string;

  @ApiPropertyOptional({ example: 'andrea.mendoza@correo.com' })
  @IsOptional()
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(120)
  email?: string;

  @ApiPropertyOptional({ example: 'Machala, Cdla. Las Crucitas' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  direccion?: string;

  @ApiPropertyOptional({ example: 'Docente' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  ocupacion?: string;

  @ApiPropertyOptional({ example: 'Ing. Pedro Loayza — 099-123-4567 (jefe inmediato)' })
  @IsOptional()
  @IsString()
  referencias?: string;

  @ApiPropertyOptional({ enum: EstadoArrendatario, default: EstadoArrendatario.ACTIVO })
  @IsOptional()
  @IsEnum(EstadoArrendatario)
  estado?: EstadoArrendatario;
}
