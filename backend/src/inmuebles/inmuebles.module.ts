import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inmueble } from './entities/inmueble.entity.js';
import { ImagenInmueble } from './entities/imagen-inmueble.entity.js';
import { Propietario } from '../propietarios/entities/propietario.entity.js';
import { Oficina } from '../oficinas/entities/oficina.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { InmueblesService } from './inmuebles.service.js';
import { InmueblesController } from './inmuebles.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Inmueble, ImagenInmueble, Propietario, Oficina, Contrato])],
  controllers: [InmueblesController],
  providers: [InmueblesService],
  exports: [InmueblesService],
})
export class InmueblesModule {}
