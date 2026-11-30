import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PagosService } from './pagos.service.js';
import { RegistrarPagoDto } from './dto/registrar-pago.dto.js';
import { FiltroPagosDto } from './dto/filtro-pagos.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { UsuarioActual } from '../comun/decoradores/usuario-actual.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Pagos')
@ApiBearerAuth()
@Controller('pagos')
export class PagosController {
  constructor(private readonly servicio: PagosService) {}

  @ApiOperation({ summary: 'Cuotas del arrendatario autenticado' })
  @Roles(RolUsuario.ARRENDATARIO)
  @Get('mis-pagos')
  misPagos(@UsuarioActual('arrendatarioId') arrendatarioId: number | null, @Query() filtro: FiltroPagosDto) {
    if (!arrendatarioId) throw new BadRequestException('La cuenta no está vinculada a una ficha de arrendatario');
    return this.servicio.misPagos(arrendatarioId, filtro);
  }

  @ApiOperation({ summary: 'Listar cuotas con filtros y paginación' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Get()
  listar(@Query() filtro: FiltroPagosDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Estado de cuenta de un contrato' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Get('estado-cuenta/:contratoId')
  estadoCuenta(@Param('contratoId', ParseIntPipe) contratoId: number) {
    return this.servicio.estadoCuenta(contratoId);
  }

  @ApiOperation({ summary: 'Obtener una cuota' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Registrar un abono total o parcial' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Patch(':id/registrar')
  registrar(@Param('id', ParseIntPipe) id: number, @Body() dto: RegistrarPagoDto) {
    return this.servicio.registrarPago(id, dto);
  }

  @ApiOperation({ summary: 'Marcar como vencidas las cuotas pendientes caducadas' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Post('actualizar-vencidas')
  actualizarVencidas() {
    return this.servicio.actualizarVencidas();
  }
}
