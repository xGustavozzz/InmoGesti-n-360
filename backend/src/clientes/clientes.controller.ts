import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ClientesService } from './clientes.service.js';
import { CrearClienteDto } from './dto/crear-cliente.dto.js';
import { ActualizarClienteDto } from './dto/actualizar-cliente.dto.js';
import { FiltroClientesDto } from './dto/filtro-clientes.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Clientes')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('clientes')
export class ClientesController {
  constructor(private readonly servicio: ClientesService) {}

  @ApiOperation({ summary: 'Listar clientes interesados con búsqueda y paginación' })
  @Get()
  listar(@Query() filtro: FiltroClientesDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Catálogo de clientes para selectores' })
  @Get('catalogo')
  catalogo() {
    return this.servicio.catalogo();
  }

  @ApiOperation({ summary: 'Obtener un cliente con sus visitas' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Registrar un cliente' })
  @Post()
  crear(@Body() dto: CrearClienteDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar un cliente' })
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarClienteDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar un cliente sin visitas registradas' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
