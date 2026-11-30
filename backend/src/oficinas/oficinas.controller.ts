import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { OficinasService } from './oficinas.service.js';
import { CrearOficinaDto } from './dto/crear-oficina.dto.js';
import { ActualizarOficinaDto } from './dto/actualizar-oficina.dto.js';
import { FiltroOficinasDto } from './dto/filtro-oficinas.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Oficinas')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('oficinas')
export class OficinasController {
  constructor(private readonly servicio: OficinasService) {}

  @ApiOperation({ summary: 'Listar oficinas con filtros y paginación' })
  @Get()
  listar(@Query() filtro: FiltroOficinasDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Catálogo de oficinas activas para selectores' })
  @Get('catalogo')
  catalogo() {
    return this.servicio.catalogo();
  }

  @ApiOperation({ summary: 'Obtener una oficina' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Registrar una oficina' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Post()
  crear(@Body() dto: CrearOficinaDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar una oficina' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarOficinaDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar o desactivar una oficina' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
