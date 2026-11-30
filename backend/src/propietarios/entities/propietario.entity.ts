import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Inmueble } from '../../inmuebles/entities/inmueble.entity.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';

@Entity('propietarios')
export class Propietario {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '0701234567' })
  @Column({ length: 20, unique: true })
  identificacion: string;

  @ApiProperty({ example: 'María Fernanda' })
  @Column({ length: 80 })
  nombres: string;

  @ApiProperty({ example: 'Suárez Jiménez' })
  @Column({ length: 80 })
  apellidos: string;

  @ApiProperty({ example: '099-111-2233' })
  @Column({ length: 30 })
  telefono: string;

  @ApiProperty({ example: 'mf.suarez@correo.com' })
  @Column({ type: 'varchar', length: 120, nullable: true })
  email: string | null;

  @ApiProperty({ example: 'Cdla. Las Brisas, calle 3ra' })
  @Column({ type: 'varchar', length: 160, nullable: true })
  direccion: string | null;

  @OneToMany(() => Inmueble, (i) => i.propietario)
  inmuebles: Relation<Inmueble>[];

  @OneToMany(() => Contrato, (c) => c.propietario)
  contratos: Relation<Contrato>[];
}
