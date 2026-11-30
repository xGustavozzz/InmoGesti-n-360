import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Arrendatario } from './entities/arrendatario.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { ArrendatariosService } from './arrendatarios.service.js';
import { ArrendatariosController } from './arrendatarios.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Arrendatario, Contrato])],
  controllers: [ArrendatariosController],
  providers: [ArrendatariosService],
  exports: [ArrendatariosService],
})
export class ArrendatariosModule {}
