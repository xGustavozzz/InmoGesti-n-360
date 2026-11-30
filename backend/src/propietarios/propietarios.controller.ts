import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PropietariosService } from './propietarios.service.js';
import { CrearPropietarioDto } from './dto/crear-propietario.dto.js';
import { ActualizarPropietarioDto } from './dto/actualizar-propietario.dto.js';
import { FiltroPropietariosDto } from './dto/filtro-propietarios.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Propietarios')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('propietarios')
export class PropietariosController {
  constructor(private readonly servicio: PropietariosService) {}

  @ApiOperation({ summary: 'Listar propietarios con búsqueda y paginación' })
  @Get()
  listar(@Query() filtro: FiltroPropietariosDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Catálogo de propietarios para selectores' })
  @Get('catalogo')
  catalogo() {
    return this.servicio.catalogo();
  }

  @ApiOperation({ summary: 'Obtener un propietario con sus inmuebles' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Registrar un propietario' })
  @Post()
  crear(@Body() dto: CrearPropietarioDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar un propietario' })
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarPropietarioDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar un propietario sin registros asociados' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
