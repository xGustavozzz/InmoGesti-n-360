import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { VisitasService } from './visitas.service.js';
import { CrearVisitaDto } from './dto/crear-visita.dto.js';
import { ActualizarVisitaDto } from './dto/actualizar-visita.dto.js';
import { FiltroVisitasDto } from './dto/filtro-visitas.dto.js';
import { ConsultaDisponibilidadDto } from '../inmuebles/dto/consulta-disponibilidad.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Visitas')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('visitas')
export class VisitasController {
  constructor(private readonly servicio: VisitasService) {}

  @ApiOperation({ summary: 'Listar visitas con filtros y paginación' })
  @Get()
  listar(@Query() filtro: FiltroVisitasDto) {
    return this.servicio.listar(filtro);
  }

  @ApiOperation({ summary: 'Agenda de visitas no canceladas en un rango de fechas' })
  @Get('agenda')
  agenda(@Query() rango: ConsultaDisponibilidadDto) {
    return this.servicio.agenda(rango.desde, rango.hasta);
  }

  @ApiOperation({ summary: 'Obtener una visita' })
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Agendar una visita' })
  @Post()
  crear(@Body() dto: CrearVisitaDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar o reprogramar una visita' })
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarVisitaDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Cancelar una visita' })
  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number, @Body() cuerpo: { motivo?: string }) {
    return this.servicio.cancelar(id, cuerpo?.motivo);
  }

  @ApiOperation({ summary: 'Eliminar una visita no realizada' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
