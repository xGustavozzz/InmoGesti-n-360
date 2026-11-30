import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Propietario } from './entities/propietario.entity.js';
import { PropietariosService } from './propietarios.service.js';
import { PropietariosController } from './propietarios.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Propietario])],
  controllers: [PropietariosController],
  providers: [PropietariosService],
  exports: [PropietariosService],
})
export class PropietariosModule {}
