import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Inmueble } from '../../inmuebles/entities/inmueble.entity.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';

@Entity('oficinas')
export class Oficina {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'InmoGestión 360 · Machala Centro' })
  @Column({ length: 120 })
  nombre: string;

  @ApiProperty({ example: 'Machala' })
  @Column({ length: 80 })
  canton: string;

  @ApiProperty({ example: 'El Oro' })
  @Column({ length: 80 })
  ciudad: string;

  @ApiProperty({ example: 'Av. 25 de Junio y Bolívar' })
  @Column({ length: 160 })
  direccion: string;

  @ApiProperty({ example: '07-293-1000' })
  @Column({ length: 30 })
  telefono: string;

  @ApiProperty({ example: true })
  @Column({ default: true })
  activa: boolean;

  @OneToMany(() => Inmueble, (i) => i.oficinaResponsable)
  inmueblesResponsable: Relation<Inmueble>[];

  @OneToMany(() => Inmueble, (i) => i.oficinaLlaves)
  inmueblesCustodiaLlaves: Relation<Inmueble>[];

  @OneToMany(() => Contrato, (c) => c.oficina)
  contratos: Relation<Contrato>[];
}
