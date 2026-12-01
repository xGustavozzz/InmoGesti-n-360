import { Module } from '@nestjs/common';
import { ConsultasModule } from '../consultas/consultas.module.js';
import { PanelModule } from '../panel/panel.module.js';
import { ReportesService } from './reportes.service.js';
import { ReportesController } from './reportes.controller.js';

@Module({
  imports: [ConsultasModule, PanelModule],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
