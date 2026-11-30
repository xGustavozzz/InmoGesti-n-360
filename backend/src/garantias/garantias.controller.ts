import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { GarantiasService } from './garantias.service.js';
import { RegistrarMovimientoDto } from './dto/registrar-movimiento.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Garantías')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('garantias')
export class GarantiasController {
  constructor(private readonly servicio: GarantiasService) {}

  @ApiOperation({ summary: 'Listar garantías con sus movimientos' })
  @Get()
  listar() {
    return this.servicio.listar();
  }

  @ApiOperation({ summary: 'Resumen económico de las garantías en custodia' })
  @Get('resumen')
  resumen() {
    return this.servicio.resumen();
  }

  @ApiOperation({ summary: 'Garantía de un contrato' })
  @Get('contrato/:contratoId')
  porContrato(@Param('contratoId', ParseIntPipe) contratoId: number) {
    return this.servicio.porContrato(contratoId);
  }

  @ApiOperation({ summary: 'Obtener una garantía' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Registrar un descuento o una devolución' })
  @Post(':id/movimientos')
  registrar(@Param('id', ParseIntPipe) id: number, @Body() dto: RegistrarMovimientoDto) {
    return this.servicio.registrarMovimiento(id, dto);
  }
}
