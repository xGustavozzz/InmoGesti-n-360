import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { RolUsuario } from '../../comun/tipos.js';
import { Arrendatario } from '../../arrendatarios/entities/arrendatario.entity.js';

@Entity('usuarios')
export class Usuario {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'admin@inmogestion360.ec' })
  @Column({ length: 120, unique: true })
  email: string;

  /** Hash bcrypt; nunca se expone en las respuestas. */
  @Exclude()
  @Column({ length: 120, select: false })
  passwordHash: string;

  @ApiProperty({ example: 'Gustavo Merchán' })
  @Column({ length: 120 })
  nombres: string;

  @ApiProperty({ enum: RolUsuario, example: RolUsuario.ADMINISTRADOR })
  @Column({ type: 'enum', enum: RolUsuario })
  rol: RolUsuario;

  @ApiProperty({ example: true })
  @Column({ default: true })
  activo: boolean;

  /** Solo para usuarios con rol Arrendatario: vincula la cuenta con su ficha. */
  @OneToOne(() => Arrendatario, (a) => a.usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'arrendatario_id' })
  arrendatario: Relation<Arrendatario> | null;
}
