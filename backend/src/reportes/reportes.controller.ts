import { Controller, Get, Param, ParseIntPipe, Query, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';

import { ReportesService } from './reportes.service.js';
import { RangoFechasDto } from '../consultas/dto/consultas.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

const EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const PDF = 'application/pdf';

@ApiTags('Reportes')
@ApiBearerAuth()
@Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly servicio: ReportesService) {}

  // ----------------------------------------------------------- Excel

  @ApiOperation({ summary: 'Cartera de contratos con su cobranza (Excel)' })
  @ApiProduces(EXCEL)
  @Get('cartera.xlsx')
  async cartera(@Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.carteraExcel(), EXCEL, this.servicio.nombreArchivo('cartera-contratos', 'xlsx'));
  }

  @ApiOperation({ summary: 'Catálogo de inmuebles (Excel)' })
  @ApiProduces(EXCEL)
  @Get('inmuebles.xlsx')
  async inmuebles(@Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.inmueblesExcel(), EXCEL, this.servicio.nombreArchivo('catalogo-inmuebles', 'xlsx'));
  }

  @ApiOperation({ summary: 'Cuotas en mora (Excel)' })
  @ApiProduces(EXCEL)
  @Get('mora.xlsx')
  async mora(@Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.moraExcel(), EXCEL, this.servicio.nombreArchivo('cuotas-en-mora', 'xlsx'));
  }

  @ApiOperation({ summary: 'Ingresos por período (Excel)' })
  @ApiProduces(EXCEL)
  @Get('ingresos.xlsx')
  async ingresos(@Query() rango: RangoFechasDto, @Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.ingresosExcel(rango.desde, rango.hasta), EXCEL, this.servicio.nombreArchivo('ingresos', 'xlsx'));
  }

  // ------------------------------------------------------------- PDF

  @ApiOperation({ summary: 'Resumen gerencial con indicadores y cuadros (PDF)' })
  @ApiProduces(PDF)
  @Get('resumen-gerencial.pdf')
  async resumen(@Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.resumenGerencialPdf(), PDF, this.servicio.nombreArchivo('resumen-gerencial', 'pdf'));
  }

  @ApiOperation({ summary: 'Ficha imprimible de un inmueble (PDF)' })
  @ApiProduces(PDF)
  @Get('inmueble/:id.pdf')
  async ficha(@Param('id', ParseIntPipe) id: number, @Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.fichaInmueblePdf(id), PDF, this.servicio.nombreArchivo(`ficha-inmueble-${id}`, 'pdf'));
  }

  @ApiOperation({ summary: 'Estado de cuenta de un contrato (PDF)' })
  @ApiProduces(PDF)
  @Get('contrato/:id.pdf')
  async estadoCuenta(@Param('id', ParseIntPipe) id: number, @Res({ passthrough: true }) res: Response) {
    return this.descargar(res, await this.servicio.estadoCuentaPdf(id), PDF, this.servicio.nombreArchivo(`estado-cuenta-${id}`, 'pdf'));
  }

  /** Cabeceras comunes de descarga; el nombre se expone para que el navegador lo respete. */
  private descargar(res: Response, contenido: Buffer, tipo: string, nombre: string): StreamableFile {
    res.set({
      'Content-Type': tipo,
      'Content-Disposition': `attachment; filename="${nombre}"`,
      'Access-Control-Expose-Headers': 'Content-Disposition',
    });
    return new StreamableFile(contenido);
  }
}
