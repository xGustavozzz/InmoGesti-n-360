import {
  BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { ContratosService } from './contratos.service.js';
import { CrearContratoDto } from './dto/crear-contrato.dto.js';
import { ActualizarContratoDto } from './dto/actualizar-contrato.dto.js';
import { FiltroContratosDto } from './dto/filtro-contratos.dto.js';
import { FinalizarContratoDto } from './dto/finalizar-contrato.dto.js';
import { RenovarContratoDto } from './dto/renovar-contrato.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { UsuarioActual } from '../comun/decoradores/usuario-actual.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Contratos')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('contratos')
export class ContratosController {
  constructor(private readonly servicio: ContratosService) {}

  @ApiOperation({ summary: 'Contratos del arrendatario autenticado' })
  @Roles(RolUsuario.ARRENDATARIO)
  @Get('mis-contratos')
  misContratos(
    @UsuarioActual('arrendatarioId') arrendatarioId: number | null,
    @Query() filtro: FiltroContratosDto,
  ) {
    if (!arrendatarioId) throw new BadRequestException('La cuenta no está vinculada a una ficha de arrendatario');
    return this.servicio.misContratos(arrendatarioId, filtro);
  }

  @ApiOperation({ summary: 'Listar contratos con filtros y paginación' })
  @Get()
  listar(@Query() filtro: FiltroContratosDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Contratos activos próximos a vencer' })
  @ApiQuery({ name: 'dias', required: false, example: 30 })
  @Get('proximos-a-vencer')
  proximos(@Query('dias') dias?: string) {
    return this.servicio.proximosAVencer(dias ? Number(dias) : 30);
  }

  @ApiOperation({ summary: 'Obtener un contrato con sus pagos y garantía' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Crear un contrato y generar su plan de pagos' })
  @Post()
  crear(@Body() dto: CrearContratoDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar condiciones o extender la vigencia' })
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarContratoDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Activar un contrato pendiente de firma' })
  @Patch(':id/activar')
  activar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.activar(id);
  }

  @ApiOperation({ summary: 'Finalizar un contrato y liquidar la garantía' })
  @Patch(':id/finalizar')
  finalizar(@Param('id', ParseIntPipe) id: number, @Body() dto: FinalizarContratoDto) {
    return this.servicio.finalizar(id, dto);
  }

  @ApiOperation({ summary: 'Cancelar un contrato sin cobros registrados' })
  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number, @Body() cuerpo: { motivo?: string }) {
    return this.servicio.cancelar(id, cuerpo?.motivo);
  }

  @ApiOperation({ summary: 'Renovar un contrato activo' })
  @Post(':id/renovar')
  renovar(@Param('id', ParseIntPipe) id: number, @Body() dto: RenovarContratoDto) {
    return this.servicio.renovar(id, dto);
  }

  @ApiOperation({ summary: 'Archivar un contrato (borrado lógico)' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
