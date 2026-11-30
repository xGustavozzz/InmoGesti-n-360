import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, Min } from 'class-validator';

export class CrearContratoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  inmuebleId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  arrendatarioId: number;

  @ApiProperty({ example: '2027-01-01' })
  @IsDateString({}, { message: 'fechaInicio debe tener formato YYYY-MM-DD' })
  fechaInicio: string;

  @ApiProperty({ example: '2027-12-31' })
  @IsDateString({}, { message: 'fechaFin debe tener formato YYYY-MM-DD' })
  fechaFin: string;

  @ApiProperty({ example: 320, description: 'Canon pactado; queda fijo aunque cambie el precio publicado' })
  @IsNumber()
  @IsPositive()
  canonMensual: number;

  @ApiPropertyOptional({ example: 320, description: 'Si se omite se toma un canon como garantía' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  valorGarantia?: number;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 28, default: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  diaVencimiento?: number;

  @ApiPropertyOptional({ example: 'Incluye alícuota de condominio.' })
  @IsOptional()
  @IsString()
  condiciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiPropertyOptional({
    default: false,
    description: 'true crea el contrato ya activo; por omisión queda Pendiente de firma',
  })
  @IsOptional()
  activarAhora?: boolean;
}
