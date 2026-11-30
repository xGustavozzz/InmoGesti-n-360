import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Garantia } from './entities/garantia.entity.js';
import { MovimientoGarantia } from './entities/movimiento-garantia.entity.js';
import { GarantiasService } from './garantias.service.js';
import { GarantiasController } from './garantias.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Garantia, MovimientoGarantia])],
  controllers: [GarantiasController],
  providers: [GarantiasService],
  exports: [GarantiasService],
})
export class GarantiasModule {}
