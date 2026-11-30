import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ConsultasService } from './consultas.service.js';
import { CasasDisponiblesDto, DiasDto, RangoFechasDto } from './dto/consultas.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

/**
 * Un endpoint por cada caso de consulta obligatorio del enunciado (13.1),
 * numerados en el mismo orden para poder demostrarlos uno a uno.
 */
@ApiTags('Consultas obligatorias')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('consultas')
export class ConsultasController {
  constructor(private readonly servicio: ConsultasService) {}

  @ApiOperation({ summary: '1. Casas disponibles por ciudad y rango de precios' })
  @Get('casas-disponibles')
  casasDisponibles(@Query() filtro: CasasDisponiblesDto) {
    return this.servicio.casasDisponibles(filtro);
  }

  @ApiOperation({ summary: '2. Inmuebles actualmente alquilados' })
  @Get('inmuebles-alquilados')
  inmueblesAlquilados() {
    return this.servicio.inmueblesAlquilados();
  }

  @ApiOperation({ summary: '3. Contratos que vencerán en los próximos 30 días' })
  @Get('contratos-por-vencer')
  contratosPorVencer(@Query() filtro: DiasDto) {
    return this.servicio.contratosPorVencer(filtro.dias ?? 30);
  }

  @ApiOperation({ summary: '4. Arrendatarios con pagos vencidos' })
  @Get('arrendatarios-con-mora')
  arrendatariosConMora() {
    return this.servicio.arrendatariosConPagosVencidos();
  }

  @ApiOperation({ summary: '5. Ingresos por período' })
  @Get('ingresos-por-periodo')
  ingresosPorPeriodo(@Query() rango: RangoFechasDto) {
    return this.servicio.ingresosPorPeriodo(rango);
  }

  @ApiOperation({ summary: '6. Historial de alquileres por inmueble' })
  @Get('historial-inmueble/:inmuebleId')
  historialPorInmueble(@Param('inmuebleId', ParseIntPipe) inmuebleId: number) {
    return this.servicio.historialPorInmueble(inmuebleId);
  }

  @ApiOperation({ summary: '7. Oficinas con mayor número de contratos activos' })
  @Get('oficinas-por-contratos')
  oficinasPorContratos() {
    return this.servicio.oficinasPorContratosActivos();
  }

  @ApiOperation({ summary: '8. Pagos pendientes por arrendatario' })
  @Get('pagos-pendientes-por-arrendatario')
  pagosPendientes() {
    return this.servicio.pagosPendientesPorArrendatario();
  }

  @ApiOperation({ summary: '9. Inmuebles con mayor ocupación durante un período' })
  @Get('mayor-ocupacion')
  mayorOcupacion(@Query() rango: RangoFechasDto) {
    return this.servicio.inmueblesMayorOcupacion(rango);
  }

  @ApiOperation({ summary: '10. Garantías pendientes de devolución' })
  @Get('garantias-pendientes')
  garantiasPendientes() {
    return this.servicio.garantiasPendientesDevolucion();
  }
}
