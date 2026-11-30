import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ArrendatariosService } from './arrendatarios.service.js';
import { CrearArrendatarioDto } from './dto/crear-arrendatario.dto.js';
import { ActualizarArrendatarioDto } from './dto/actualizar-arrendatario.dto.js';
import { FiltroArrendatariosDto } from './dto/filtro-arrendatarios.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Arrendatarios')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('arrendatarios')
export class ArrendatariosController {
  constructor(private readonly servicio: ArrendatariosService) {}

  @ApiOperation({ summary: 'Listar arrendatarios con filtros y paginación' })
  @Get()
  listar(@Query() filtro: FiltroArrendatariosDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Catálogo de arrendatarios activos para selectores' })
  @Get('catalogo')
  catalogo() {
    return this.servicio.catalogo();
  }

  @ApiOperation({ summary: 'Obtener un arrendatario con sus contratos' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Historial de arrendamientos del arrendatario' })
  @Get(':id/historial')
  historial(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.historial(id);
  }

  @ApiOperation({ summary: 'Registrar un arrendatario' })
  @Post()
  crear(@Body() dto: CrearArrendatarioDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar un arrendatario' })
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarArrendatarioDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar o dar de baja a un arrendatario' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
