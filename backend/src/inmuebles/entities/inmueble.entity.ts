import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Acondicionamiento, Disponibilidad, Modalidad, TipoInmueble } from '../../comun/tipos.js';
import { decimalATexto } from '../../comun/transformadores.js';
import { Oficina } from '../../oficinas/entities/oficina.entity.js';
import { Propietario } from '../../propietarios/entities/propietario.entity.js';
import { ImagenInmueble } from './imagen-inmueble.entity.js';
import { Visita } from '../../visitas/entities/visita.entity.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';

@Entity('inmuebles')
export class Inmueble {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'INM-001', description: 'Referencia única del inmueble' })
  @Column({ length: 20, unique: true })
  referencia: string;

  @ApiProperty({ enum: TipoInmueble })
  @Column({ type: 'enum', enum: TipoInmueble })
  tipo: TipoInmueble;

  @ApiProperty({ example: 120 })
  @Column('decimal', { precision: 10, scale: 2, transformer: decimalATexto })
  superficieM2: number;

  @ApiProperty({ example: 'Cdla. Unioro, calle 2da' })
  @Column({ length: 160 })
  direccion: string;

  @ApiProperty({ example: 'Machala' })
  @Column({ length: 80 })
  ciudad: string;

  @ApiProperty({ example: 'Machala' })
  @Column({ length: 80 })
  canton: string;

  @ApiProperty({ example: 'Unioro' })
  @Column({ length: 80 })
  zona: string;

  @ApiProperty({ example: 'Casa de un piso con jardín frontal y garaje cubierto.' })
  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @ApiProperty({ enum: Disponibilidad })
  @Column({ type: 'enum', enum: Disponibilidad, default: Disponibilidad.DISPONIBLE })
  disponibilidad: Disponibilidad;

  @ApiProperty({ enum: Modalidad })
  @Column({ type: 'enum', enum: Modalidad })
  modalidad: Modalidad;

  @ApiProperty({ example: 85000, nullable: true })
  @Column('decimal', { precision: 12, scale: 2, nullable: true, transformer: decimalATexto })
  precioVenta: number | null;

  @ApiProperty({ example: 320, nullable: true, description: 'Canon mensual publicado' })
  @Column('decimal', { precision: 12, scale: 2, nullable: true, transformer: decimalATexto })
  precioAlquiler: number | null;

  // ---- Características particulares (nullable según el tipo; se validan por DTO) ----

  @ApiProperty({ example: 3, nullable: true })
  @Column({ type: 'int', nullable: true })
  habitaciones: number | null;

  @ApiProperty({ example: 2, nullable: true })
  @Column({ type: 'int', nullable: true })
  banos: number | null;

  @ApiProperty({ example: 1, nullable: true, description: 'Solo villas' })
  @Column({ type: 'int', nullable: true })
  cocinas: number | null;

  @ApiProperty({ example: 400, nullable: true, description: 'Solo villas' })
  @Column('decimal', { precision: 10, scale: 2, nullable: true, transformer: decimalATexto })
  parcelaM2: number | null;

  @ApiProperty({ example: 'Los Almendros', nullable: true, description: 'Solo villas' })
  @Column({ type: 'varchar', length: 120, nullable: true })
  urbanizacion: string | null;

  @ApiProperty({ example: ['Piscina', 'Garaje doble'], nullable: true, description: 'Solo villas' })
  @Column({ type: 'simple-array', nullable: true })
  equipamiento: string[] | null;

  @ApiProperty({ example: 2, nullable: true, description: 'Solo locales comerciales' })
  @Column({ type: 'int', nullable: true })
  numeroAccesos: number | null;

  @ApiProperty({ enum: Acondicionamiento, nullable: true, description: 'Solo locales comerciales' })
  @Column({ type: 'enum', enum: Acondicionamiento, nullable: true })
  acondicionamiento: Acondicionamiento | null;

  // ---- Relaciones ----

  @ManyToOne(() => Propietario, (p) => p.inmuebles, { nullable: false, eager: true })
  propietario: Relation<Propietario>;

  @ManyToOne(() => Oficina, (o) => o.inmueblesResponsable, { nullable: false, eager: true })
  oficinaResponsable: Relation<Oficina>;

  @ApiProperty({ description: 'Oficina que custodia las llaves (opcional)' })
  @ManyToOne(() => Oficina, (o) => o.inmueblesCustodiaLlaves, { nullable: true, eager: true })
  oficinaLlaves: Relation<Oficina> | null;

  @OneToMany(() => ImagenInmueble, (img) => img.inmueble, { cascade: true, eager: true })
  imagenes: Relation<ImagenInmueble>[];

  @OneToMany(() => Visita, (v) => v.inmueble)
  visitas: Relation<Visita>[];

  @OneToMany(() => Contrato, (c) => c.inmueble)
  contratos: Relation<Contrato>[];
}
