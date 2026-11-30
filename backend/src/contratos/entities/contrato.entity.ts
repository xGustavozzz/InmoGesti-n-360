import {
  Column, CreateDateColumn, DeleteDateColumn, Entity, ManyToOne,
  OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoContrato } from '../../comun/tipos.js';
import { decimalATexto } from '../../comun/transformadores.js';
import { Inmueble } from '../../inmuebles/entities/inmueble.entity.js';
import { Propietario } from '../../propietarios/entities/propietario.entity.js';
import { Arrendatario } from '../../arrendatarios/entities/arrendatario.entity.js';
import { Oficina } from '../../oficinas/entities/oficina.entity.js';
import { Pago } from '../../pagos/entities/pago.entity.js';
import { Garantia } from '../../garantias/entities/garantia.entity.js';

@Entity('contratos')
export class Contrato {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'CTR-0001', description: 'Código único del contrato' })
  @Column({ length: 20, unique: true })
  codigo: string;

  @ApiProperty({ example: '2026-01-01' })
  @Column({ type: 'date' })
  fechaInicio: string;

  @ApiProperty({ example: '2026-12-31' })
  @Column({ type: 'date' })
  fechaFin: string;

  @ApiProperty({ example: 320, description: 'Canon pactado; no cambia si varía el precio publicado' })
  @Column('decimal', { precision: 12, scale: 2, transformer: decimalATexto })
  canonMensual: number;

  @ApiProperty({ example: 320, description: 'Valor de la garantía pactada' })
  @Column('decimal', { precision: 12, scale: 2, default: 0, transformer: decimalATexto })
  valorGarantia: number;

  @ApiProperty({ example: 5, description: 'Día del mes en que vence cada cuota (1-31)' })
  @Column({ type: 'int', default: 5 })
  diaVencimiento: number;

  @ApiProperty({ example: 'Incluye alícuota de condominio.' })
  @Column({ type: 'text', nullable: true })
  condiciones: string | null;

  @ApiProperty({ example: 'El arrendatario entrega 2 cheques posfechados.' })
  @Column({ type: 'text', nullable: true })
  observaciones: string | null;

  @ApiProperty({ enum: EstadoContrato })
  @Column({ type: 'enum', enum: EstadoContrato, default: EstadoContrato.PENDIENTE })
  estado: EstadoContrato;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  /** Borrado lógico: nunca se elimina físicamente un contrato con movimientos económicos. */
  @DeleteDateColumn()
  eliminadoEn: Date | null;

  @ManyToOne(() => Inmueble, (i) => i.contratos, { nullable: false, eager: true })
  inmueble: Relation<Inmueble>;

  @ManyToOne(() => Arrendatario, (a) => a.contratos, { nullable: false, eager: true })
  arrendatario: Relation<Arrendatario>;

  @ManyToOne(() => Propietario, (p) => p.contratos, { nullable: false, eager: true })
  propietario: Relation<Propietario>;

  @ManyToOne(() => Oficina, (o) => o.contratos, { nullable: false, eager: true })
  oficina: Relation<Oficina>;

  @OneToMany(() => Pago, (p) => p.contrato)
  pagos: Relation<Pago>[];

  @OneToOne(() => Garantia, (g) => g.contrato)
  garantia: Relation<Garantia> | null;
}
