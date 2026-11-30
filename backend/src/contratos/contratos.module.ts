import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contrato } from './entities/contrato.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { Arrendatario } from '../arrendatarios/entities/arrendatario.entity.js';
import { Pago } from '../pagos/entities/pago.entity.js';
import { Garantia } from '../garantias/entities/garantia.entity.js';
import { MovimientoGarantia } from '../garantias/entities/movimiento-garantia.entity.js';
import { ContratosService } from './contratos.service.js';
import { ContratosController } from './contratos.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Contrato, Inmueble, Arrendatario, Pago, Garantia, MovimientoGarantia])],
  controllers: [ContratosController],
  providers: [ContratosService],
  exports: [ContratosService],
})
export class ContratosModule {}
