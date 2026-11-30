import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Inmueble } from './inmueble.entity.js';

@Entity('imagenes_inmueble')
export class ImagenInmueble {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '/uploads/inmuebles/inm-001-a.webp' })
  @Column({ length: 300 })
  url: string;

  @ApiProperty({ example: 'inm-001-a.webp' })
  @Column({ type: 'varchar', length: 160, nullable: true })
  nombreArchivo: string | null;

  @ApiProperty({ example: true, description: 'Fotografía principal del inmueble' })
  @Column({ default: false })
  esPrincipal: boolean;

  @ApiProperty({ example: 0 })
  @Column({ type: 'int', default: 0 })
  orden: number;

  @CreateDateColumn()
  creadoEn: Date;

  @ManyToOne(() => Inmueble, (i) => i.imagenes, { nullable: false, onDelete: 'CASCADE' })
  inmueble: Relation<Inmueble>;
}
