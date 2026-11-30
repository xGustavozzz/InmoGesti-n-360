import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PanelService } from './panel.service.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Panel')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('panel')
export class PanelController {
  constructor(private readonly servicio: PanelService) {}

  @ApiOperation({ summary: 'Indicadores y series del panel en una sola respuesta' })
  @Get()
  resumen() {
    return this.servicio.resumen();
  }

  @ApiOperation({ summary: 'Solo los indicadores numéricos' })
  @Get('indicadores')
  indicadores() {
    return this.servicio.indicadores();
  }

  @ApiOperation({ summary: 'Solo las series para los gráficos' })
  @Get('graficos')
  graficos() {
    return this.servicio.graficos();
  }
}
