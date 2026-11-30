import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CrearPropietarioDto {
  @ApiProperty({ example: '0701234567', description: 'Cédula o RUC; debe ser única' })
  @IsString()
  @Matches(/^\d{10}(\d{3})?$/, { message: 'La identificación debe tener 10 dígitos (cédula) o 13 (RUC)' })
  identificacion: string;

  @ApiProperty({ example: 'María Fernanda' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nombres: string;

  @ApiProperty({ example: 'Suárez Jiménez' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidos: string;

  @ApiProperty({ example: '099-111-2233' })
  @IsString()
  @MaxLength(30)
  telefono: string;

  @ApiPropertyOptional({ example: 'mf.suarez@correo.com' })
  @IsOptional()
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(120)
  email?: string;

  @ApiPropertyOptional({ example: 'Cdla. Las Brisas, calle 3ra' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  direccion?: string;
}
