import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';

export class ConsultaDisponibilidadDto {
  @ApiProperty({ example: '2027-01-01' })
  @IsDateString({}, { message: 'desde debe tener formato YYYY-MM-DD' })
  desde: string;

  @ApiProperty({ example: '2027-12-31' })
  @IsDateString({}, { message: 'hasta debe tener formato YYYY-MM-DD' })
  hasta: string;
}
