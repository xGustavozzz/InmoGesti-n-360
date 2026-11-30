import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Visita } from '../../visitas/entities/visita.entity.js';

@Entity('clientes')
export class Cliente {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '0756781234' })
  @Column({ length: 20, unique: true })
  identificacion: string;

  @ApiProperty({ example: 'Felipe' })
  @Column({ length: 80 })
  nombres: string;

  @ApiProperty({ example: 'Ulloa Barzola' })
  @Column({ length: 80 })
  apellidos: string;

  @ApiProperty({ example: '099-700-0001' })
  @Column({ length: 30 })
  telefono: string;

  @ApiProperty({ example: 'felipe.ulloa@correo.com' })
  @Column({ type: 'varchar', length: 120, nullable: true })
  email: string | null;

  @OneToMany(() => Visita, (v) => v.cliente)
  visitas: Relation<Visita>[];
}
