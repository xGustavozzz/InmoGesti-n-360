import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoVisita } from '../../comun/tipos.js';
import { Inmueble } from '../../inmuebles/entities/inmueble.entity.js';
import { Cliente } from '../../clientes/entities/cliente.entity.js';

/**
 * Índice único parcial: impide dos visitas al mismo inmueble en la misma fecha y hora,
 * salvo que la existente esté cancelada (regla RF-06).
 */
@Index('uq_visita_inmueble_fecha_hora', ['inmueble', 'fecha', 'hora'], {
  unique: true,
  where: `estado <> 'Cancelada'`,
})
@Entity('visitas')
export class Visita {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '2026-01-10' })
  @Column({ type: 'date' })
  fecha: string;

  @ApiProperty({ example: '10:00' })
  @Column({ type: 'time' })
  hora: string;

  @ApiProperty({ enum: EstadoVisita })
  @Column({ type: 'enum', enum: EstadoVisita, default: EstadoVisita.PROGRAMADA })
  estado: EstadoVisita;

  @ApiProperty({ example: 'Le gustó, evaluará financiamiento.' })
  @Column({ type: 'text', nullable: true })
  comentario: string | null;

  @ManyToOne(() => Inmueble, (i) => i.visitas, { nullable: false, eager: true, onDelete: 'CASCADE' })
  inmueble: Relation<Inmueble>;

  @ManyToOne(() => Cliente, (c) => c.visitas, { nullable: false, eager: true })
  cliente: Relation<Cliente>;
}
