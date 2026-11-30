import { Column, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoArrendatario } from '../../comun/tipos.js';
import { Contrato } from '../../contratos/entities/contrato.entity.js';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';

@Entity('arrendatarios')
export class Arrendatario {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '0705554433' })
  @Column({ length: 20, unique: true })
  identificacion: string;

  @ApiProperty({ example: 'Andrea Carolina' })
  @Column({ length: 80 })
  nombres: string;

  @ApiProperty({ example: 'Mendoza Castro' })
  @Column({ length: 80 })
  apellidos: string;

  @ApiProperty({ example: '099-800-1122' })
  @Column({ length: 30 })
  telefono: string;

  @ApiProperty({ example: 'andrea.mendoza@correo.com' })
  @Column({ type: 'varchar', length: 120, nullable: true })
  email: string | null;

  @ApiProperty({ example: 'Cdla. Las Crucitas, calle 8va' })
  @Column({ type: 'varchar', length: 160, nullable: true })
  direccion: string | null;

  @ApiProperty({ example: 'Docente' })
  @Column({ type: 'varchar', length: 80, nullable: true })
  ocupacion: string | null;

  @ApiProperty({ example: 'Ing. Pedro Loayza — 099-123-4567 (jefe inmediato)' })
  @Column({ type: 'text', nullable: true })
  referencias: string | null;

  @ApiProperty({ enum: EstadoArrendatario, example: EstadoArrendatario.ACTIVO })
  @Column({ type: 'enum', enum: EstadoArrendatario, default: EstadoArrendatario.ACTIVO })
  estado: EstadoArrendatario;

  @OneToMany(() => Contrato, (c) => c.arrendatario)
  contratos: Relation<Contrato>[];

  @OneToOne(() => Usuario, (u) => u.arrendatario)
  usuario: Relation<Usuario> | null;
}
