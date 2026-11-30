import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Visita } from './entities/visita.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { VisitasService } from './visitas.service.js';
import { VisitasController } from './visitas.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Visita, Inmueble, Cliente])],
  controllers: [VisitasController],
  providers: [VisitasService],
  exports: [VisitasService],
})
export class VisitasModule {}
