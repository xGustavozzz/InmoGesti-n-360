import { Column, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { decimalATexto } from '../../comun/transformadores.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';
import { MovimientoGarantia } from './movimiento-garantia.entity.js';

@Entity('garantias')
export class Garantia {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 320, description: 'Valor recibido como garantía' })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  valorRecibido: number;

  @ApiProperty({ example: '2026-01-01' })
  @Column({ type: 'date' })
  fechaRecepcion: string;

  @ApiProperty({ example: 120, description: 'Total descontado por daños u obligaciones pendientes' })
  @Column('decimal', { precision: 12, scale: 2, default: 0, transformer: decimalATexto })
  totalDescuentos: number;

  @ApiProperty({ example: 100, description: 'Total ya devuelto al arrendatario' })
  @Column('decimal', { precision: 12, scale: 2, default: 0, transformer: decimalATexto })
  totalDevuelto: number;

  @ApiProperty({ example: 100, description: 'Saldo que aún debe devolverse' })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  saldoPorDevolver: number;

  @OneToOne(() => Contrato, (c) => c.garantia, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contrato_id' })
  contrato: Relation<Contrato>;

  @OneToMany(() => MovimientoGarantia, (m) => m.garantia, { cascade: true })
  movimientos: Relation<MovimientoGarantia>[];
}
