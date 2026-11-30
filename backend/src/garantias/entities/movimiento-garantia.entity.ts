import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TipoMovimientoGarantia } from '../../comun/tipos.js';
import { decimalATexto } from '../../comun/transformadores.js';
import { Garantia } from './garantia.entity.js';

@Entity('movimientos_garantia')
export class MovimientoGarantia {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ enum: TipoMovimientoGarantia })
  @Column({ type: 'enum', enum: TipoMovimientoGarantia })
  tipo: TipoMovimientoGarantia;

  @ApiProperty({ example: 120 })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  valor: number;

  @ApiProperty({ example: '2026-12-31' })
  @Column({ type: 'date' })
  fecha: string;

  @ApiProperty({ example: 'Descuento por reparación de puerta principal.' })
  @Column({ type: 'text', nullable: true })
  motivo: string | null;

  @CreateDateColumn()
  creadoEn: Date;

  @ManyToOne(() => Garantia, (g) => g.movimientos, { nullable: false, onDelete: 'CASCADE' })
  garantia: Relation<Garantia>;
}
