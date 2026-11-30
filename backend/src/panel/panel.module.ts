import { Module } from '@nestjs/common';
import { PanelService } from './panel.service.js';
import { PanelController } from './panel.controller.js';

@Module({
  controllers: [PanelController],
  providers: [PanelService],
  exports: [PanelService],
})
export class PanelModule {}
