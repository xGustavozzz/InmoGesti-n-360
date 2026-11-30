import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { InmueblesService } from './inmuebles.service.js';
import { CrearInmuebleDto } from './dto/crear-inmueble.dto.js';
import { ActualizarInmuebleDto } from './dto/actualizar-inmueble.dto.js';
import { FiltroInmueblesDto } from './dto/filtro-inmuebles.dto.js';
import { CambiarDisponibilidadDto } from './dto/cambiar-disponibilidad.dto.js';
import { ConsultaDisponibilidadDto } from './dto/consulta-disponibilidad.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Inmuebles')
@ApiBearerAuth()
@Controller('inmuebles')
export class InmueblesController {
  constructor(private readonly servicio: InmueblesService) {}

  @ApiOperation({ summary: 'Búsqueda avanzada de inmuebles con paginación' })
  @Get()
  listar(@Query() filtro: FiltroInmueblesDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Obtener un inmueble con sus imágenes' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Historial de contratos del inmueble' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Get(':id/contratos')
  historial(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.historialContratos(id);
  }

  @ApiOperation({ summary: 'Verificar disponibilidad del inmueble en un rango de fechas' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Get(':id/disponibilidad')
  disponibilidad(@Param('id', ParseIntPipe) id: number, @Query() rango: ConsultaDisponibilidadDto) {
    return this.servicio.verificarDisponibilidad(id, rango.desde, rango.hasta);
  }

  @ApiOperation({ summary: 'Registrar un inmueble' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Post()
  crear(@Body() dto: CrearInmuebleDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar un inmueble' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarInmuebleDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Cambiar el estado de disponibilidad' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Patch(':id/disponibilidad')
  cambiarDisponibilidad(@Param('id', ParseIntPipe) id: number, @Body() dto: CambiarDisponibilidadDto) {
    return this.servicio.cambiarDisponibilidad(id, dto.disponibilidad);
  }

  @ApiOperation({ summary: 'Eliminar un inmueble sin historial de contratos' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
