import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inmueble } from './entities/inmueble.entity.js';
import { ImagenInmueble } from './entities/imagen-inmueble.entity.js';
import { Propietario } from '../propietarios/entities/propietario.entity.js';
import { Oficina } from '../oficinas/entities/oficina.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { InmueblesService } from './inmuebles.service.js';
import { InmueblesController } from './inmuebles.controller.js';
import { ImagenesService } from './imagenes.service.js';
import { ImagenesController } from './imagenes.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Inmueble, ImagenInmueble, Propietario, Oficina, Contrato])],
  // El controlador de imágenes se declara primero porque sus rutas son más
  // específicas que `inmuebles/:id`.
  controllers: [ImagenesController, InmueblesController],
  providers: [InmueblesService, ImagenesService],
  exports: [InmueblesService, ImagenesService],
})
export class InmueblesModule {}
