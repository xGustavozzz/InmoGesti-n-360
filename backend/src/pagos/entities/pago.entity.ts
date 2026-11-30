import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoPago, MetodoPago } from '../../comun/tipos.js';
import { decimalATexto } from '../../comun/transformadores.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';

/** Un contrato no puede tener dos obligaciones para el mismo período (RF-18). */
@Index('uq_pago_contrato_periodo', ['contrato', 'periodo'], { unique: true })
@Entity('pagos')
export class Pago {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'PAG-000001' })
  @Column({ length: 20, unique: true })
  codigo: string;

  @ApiProperty({ example: '2026-03', description: 'Período facturado (YYYY-MM)' })
  @Column({ length: 7 })
  periodo: string;

  @ApiProperty({ example: '2026-03-05' })
  @Column({ type: 'date' })
  fechaVencimiento: string;

  @ApiProperty({ example: '2026-03-04', nullable: true })
  @Column({ type: 'date', nullable: true })
  fechaPago: string | null;

  @ApiProperty({ example: 320, description: 'Valor mensual de la obligación' })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  valorMensual: number;

  @ApiProperty({ example: 150, description: 'Total abonado hasta el momento' })
  @Column('decimal', { precision: 12, scale: 2, default: 0, transformer: decimalATexto })
  abono: number;

  @ApiProperty({ example: 170, description: 'Saldo pendiente (valorMensual - abono)' })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  saldo: number;

  @ApiProperty({ enum: MetodoPago, nullable: true })
  @Column({ type: 'enum', enum: MetodoPago, nullable: true })
  metodo: MetodoPago | null;

  @ApiProperty({ example: 'TRF-99120', nullable: true })
  @Column({ type: 'varchar', length: 60, nullable: true })
  comprobante: string | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'text', nullable: true })
  observaciones: string | null;

  @ApiProperty({ enum: EstadoPago })
  @Column({ type: 'enum', enum: EstadoPago, default: EstadoPago.PENDIENTE })
  estado: EstadoPago;

  @CreateDateColumn()
  creadoEn: Date;

  @ManyToOne(() => Contrato, (c) => c.pagos, { nullable: false, onDelete: 'CASCADE' })
  contrato: Relation<Contrato>;
}
