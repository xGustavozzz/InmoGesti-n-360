import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Oficina } from './entities/oficina.entity.js';
import { OficinasService } from './oficinas.service.js';
import { OficinasController } from './oficinas.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Oficina])],
  controllers: [OficinasController],
  providers: [OficinasService],
  exports: [OficinasService],
})
export class OficinasModule {}
