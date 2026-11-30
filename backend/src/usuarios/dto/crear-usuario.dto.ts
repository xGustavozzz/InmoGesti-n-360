import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsEnum, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { RolUsuario } from '../../comun/tipos.js';

export class CrearUsuarioDto {
  @ApiProperty({ example: 'agente.pasaje@inmogestion360.ec' })
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(120)
  email: string;

  @ApiProperty({ example: 'Inmo.2026', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password: string;

  @ApiProperty({ example: 'Lorena Castillo' })
  @IsString()
  @MaxLength(120)
  nombres: string;

  @ApiProperty({ enum: RolUsuario })
  @IsEnum(RolUsuario)
  rol: RolUsuario;

  @ApiPropertyOptional({ description: 'Obligatorio cuando el rol es Arrendatario' })
  @IsOptional()
  @IsInt()
  arrendatarioId?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
