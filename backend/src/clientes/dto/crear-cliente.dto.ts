import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CrearClienteDto {
  @ApiProperty({ example: '0756781234', description: 'Cédula o RUC; debe ser única' })
  @IsString()
  @Matches(/^\d{10}(\d{3})?$/, { message: 'La identificación debe tener 10 dígitos (cédula) o 13 (RUC)' })
  identificacion: string;

  @ApiProperty({ example: 'Felipe' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nombres: string;

  @ApiProperty({ example: 'Ulloa Barzola' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidos: string;

  @ApiProperty({ example: '099-700-0001' })
  @IsString()
  @MaxLength(30)
  telefono: string;

  @ApiPropertyOptional({ example: 'felipe.ulloa@correo.com' })
  @IsOptional()
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(120)
  email?: string;
}
