import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

import { Contrato } from '../contratos/entities/contrato.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { ConsultasService } from '../consultas/consultas.service.js';
import { PanelService } from '../panel/panel.service.js';
import { hoyIso } from '../comun/fechas.js';

type Fila = Record<string, string | number | null>;

interface Columna {
  encabezado: string;
  clave: string;
  ancho: number;
  formato?: string;
}

const FORMATO_DINERO = '"$"#,##0.00';

/** Reportes exportables a Excel y PDF (RF-24 / entregable de reportes). */
@Injectable()
export class ReportesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly consultas: ConsultasService,
    private readonly panel: PanelService,
  ) {}

  // ---------------------------------------------------------------- Excel

  /** Cartera de contratos activos con su cobranza acumulada. */
  async carteraExcel(): Promise<Buffer> {
    const filas: Fila[] = await this.dataSource.query(
      `SELECT c.codigo AS contrato, i.referencia AS inmueble, i.tipo, i.ciudad,
              a.nombres || ' ' || a.apellidos AS arrendatario,
              o.nombre AS oficina, c.estado,
              c."fechaInicio"::text AS inicio, c."fechaFin"::text AS fin,
              c."canonMensual"::float AS canon,
              COALESCE(SUM(p."valorMensual"), 0)::float AS facturado,
              COALESCE(SUM(p.abono), 0)::float AS cobrado,
              COALESCE(SUM(p.saldo), 0)::float AS saldo
       FROM contratos c
       JOIN inmuebles i ON i.id = c."inmuebleId"
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       JOIN oficinas o ON o.id = c."oficinaId"
       LEFT JOIN pagos p ON p."contratoId" = c.id
       WHERE c."eliminadoEn" IS NULL
       GROUP BY c.codigo, i.referencia, i.tipo, i.ciudad, a.nombres, a.apellidos,
                o.nombre, c.estado, c."fechaInicio", c."fechaFin", c."canonMensual"
       ORDER BY c.codigo`,
    );

    return this.construirExcel('Cartera de contratos', 'Contratos', filas, [
      { encabezado: 'Contrato', clave: 'contrato', ancho: 12 },
      { encabezado: 'Inmueble', clave: 'inmueble', ancho: 12 },
      { encabezado: 'Tipo', clave: 'tipo', ancho: 14 },
      { encabezado: 'Ciudad', clave: 'ciudad', ancho: 14 },
      { encabezado: 'Arrendatario', clave: 'arrendatario', ancho: 32 },
      { encabezado: 'Oficina', clave: 'oficina', ancho: 32 },
      { encabezado: 'Estado', clave: 'estado', ancho: 12 },
      { encabezado: 'Inicio', clave: 'inicio', ancho: 12 },
      { encabezado: 'Fin', clave: 'fin', ancho: 12 },
      { encabezado: 'Canon', clave: 'canon', ancho: 12, formato: FORMATO_DINERO },
      { encabezado: 'Facturado', clave: 'facturado', ancho: 14, formato: FORMATO_DINERO },
      { encabezado: 'Cobrado', clave: 'cobrado', ancho: 14, formato: FORMATO_DINERO },
      { encabezado: 'Saldo', clave: 'saldo', ancho: 14, formato: FORMATO_DINERO },
    ]);
  }

  /** Catálogo completo de inmuebles. */
  async inmueblesExcel(): Promise<Buffer> {
    const filas: Fila[] = await this.dataSource.query(
      `SELECT i.referencia, i.tipo, i.disponibilidad, i.modalidad,
              i.ciudad, i.canton, i.zona, i.direccion,
              i."superficieM2"::float AS superficie,
              i.habitaciones, i.banos,
              i."precioVenta"::float AS precio_venta,
              i."precioAlquiler"::float AS precio_alquiler,
              p.nombres || ' ' || p.apellidos AS propietario,
              o.nombre AS oficina
       FROM inmuebles i
       JOIN propietarios p ON p.id = i."propietarioId"
       JOIN oficinas o ON o.id = i."oficinaResponsableId"
       ORDER BY i.referencia`,
    );

    return this.construirExcel('Catálogo de inmuebles', 'Inmuebles', filas, [
      { encabezado: 'Referencia', clave: 'referencia', ancho: 12 },
      { encabezado: 'Tipo', clave: 'tipo', ancho: 14 },
      { encabezado: 'Disponibilidad', clave: 'disponibilidad', ancho: 16 },
      { encabezado: 'Modalidad', clave: 'modalidad', ancho: 12 },
      { encabezado: 'Ciudad', clave: 'ciudad', ancho: 14 },
      { encabezado: 'Cantón', clave: 'canton', ancho: 14 },
      { encabezado: 'Zona', clave: 'zona', ancho: 18 },
      { encabezado: 'Dirección', clave: 'direccion', ancho: 34 },
      { encabezado: 'Superficie m²', clave: 'superficie', ancho: 14, formato: '#,##0.00' },
      { encabezado: 'Habitaciones', clave: 'habitaciones', ancho: 13 },
      { encabezado: 'Baños', clave: 'banos', ancho: 9 },
      { encabezado: 'Precio venta', clave: 'precio_venta', ancho: 15, formato: FORMATO_DINERO },
      { encabezado: 'Canon alquiler', clave: 'precio_alquiler', ancho: 15, formato: FORMATO_DINERO },
      { encabezado: 'Propietario', clave: 'propietario', ancho: 30 },
      { encabezado: 'Oficina', clave: 'oficina', ancho: 32 },
    ]);
  }

  /** Cuotas en mora, para gestión de cobranza. */
  async moraExcel(): Promise<Buffer> {
    const filas: Fila[] = await this.dataSource.query(
      `SELECT p.codigo AS cuota, p.periodo, p."fechaVencimiento"::text AS vencimiento,
              (CURRENT_DATE - p."fechaVencimiento") AS dias_atraso,
              p.estado,
              p."valorMensual"::float AS valor, p.abono::float AS abono, p.saldo::float AS saldo,
              c.codigo AS contrato, i.referencia AS inmueble,
              a.nombres || ' ' || a.apellidos AS arrendatario, a.telefono
       FROM pagos p
       JOIN contratos c ON c.id = p."contratoId" AND c."eliminadoEn" IS NULL
       JOIN inmuebles i ON i.id = c."inmuebleId"
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       WHERE p.saldo > 0 AND p."fechaVencimiento" < CURRENT_DATE
       ORDER BY p."fechaVencimiento" ASC`,
    );

    return this.construirExcel('Cuotas en mora', 'Mora', filas, [
      { encabezado: 'Cuota', clave: 'cuota', ancho: 14 },
      { encabezado: 'Período', clave: 'periodo', ancho: 10 },
      { encabezado: 'Vencimiento', clave: 'vencimiento', ancho: 13 },
      { encabezado: 'Días de atraso', clave: 'dias_atraso', ancho: 14 },
      { encabezado: 'Estado', clave: 'estado', ancho: 11 },
      { encabezado: 'Valor', clave: 'valor', ancho: 12, formato: FORMATO_DINERO },
      { encabezado: 'Abonado', clave: 'abono', ancho: 12, formato: FORMATO_DINERO },
      { encabezado: 'Saldo', clave: 'saldo', ancho: 12, formato: FORMATO_DINERO },
      { encabezado: 'Contrato', clave: 'contrato', ancho: 12 },
      { encabezado: 'Inmueble', clave: 'inmueble', ancho: 12 },
      { encabezado: 'Arrendatario', clave: 'arrendatario', ancho: 32 },
      { encabezado: 'Teléfono', clave: 'telefono', ancho: 16 },
    ]);
  }

  /** Ingresos mes a mes con su porcentaje de cobranza. */
  async ingresosExcel(desde?: string, hasta?: string): Promise<Buffer> {
    const resultado = await this.consultas.ingresosPorPeriodo({ desde, hasta });
    const filas = resultado.datos as Fila[];

    return this.construirExcel(
      `Ingresos por período (${resultado.desde} a ${resultado.hasta})`,
      'Ingresos',
      filas,
      [
        { encabezado: 'Período', clave: 'periodo', ancho: 12 },
        { encabezado: 'Cuotas', clave: 'cuotas', ancho: 10 },
        { encabezado: 'Facturado', clave: 'facturado', ancho: 15, formato: FORMATO_DINERO },
        { encabezado: 'Cobrado', clave: 'cobrado', ancho: 15, formato: FORMATO_DINERO },
        { encabezado: 'Por cobrar', clave: 'por_cobrar', ancho: 15, formato: FORMATO_DINERO },
        { encabezado: '% cobrado', clave: 'porcentaje_cobrado', ancho: 12, formato: '0.00"%"' },
      ],
    );
  }

  // ------------------------------------------------------------------ PDF

  /** Ficha imprimible de un inmueble: datos, propietario, oficinas y visitas. */
  async fichaInmueblePdf(id: number): Promise<Buffer> {
    const inmueble = await this.dataSource.getRepository(Inmueble).findOne({
      where: { id },
      relations: { imagenes: true, visitas: { cliente: true }, contratos: { arrendatario: true } },
    });
    if (!inmueble) throw new NotFoundException(`No existe el inmueble ${id}`);

    return this.construirPdf(`Ficha del inmueble ${inmueble.referencia}`, (doc) => {
      this.bloque(doc, 'Datos generales', [
        ['Referencia', inmueble.referencia],
        ['Tipo', inmueble.tipo],
        ['Superficie', `${inmueble.superficieM2} m²`],
        ['Dirección', inmueble.direccion],
        ['Ubicación', `${inmueble.zona}, ${inmueble.canton} (${inmueble.ciudad})`],
        ['Modalidad', inmueble.modalidad],
        ['Disponibilidad', inmueble.disponibilidad],
        ['Precio de venta', inmueble.precioVenta === null ? 'No aplica' : this.moneda(inmueble.precioVenta)],
        ['Canon de alquiler', inmueble.precioAlquiler === null ? 'No aplica' : this.moneda(inmueble.precioAlquiler)],
      ]);

      const caracteristicas: [string, string][] = [];
      if (inmueble.habitaciones !== null) caracteristicas.push(['Habitaciones', String(inmueble.habitaciones)]);
      if (inmueble.banos !== null) caracteristicas.push(['Baños', String(inmueble.banos)]);
      if (inmueble.cocinas !== null) caracteristicas.push(['Cocinas', String(inmueble.cocinas)]);
      if (inmueble.parcelaM2 !== null) caracteristicas.push(['Parcela', `${inmueble.parcelaM2} m²`]);
      if (inmueble.urbanizacion) caracteristicas.push(['Urbanización', inmueble.urbanizacion]);
      if (inmueble.equipamiento?.length) caracteristicas.push(['Equipamiento', inmueble.equipamiento.join(', ')]);
      if (inmueble.numeroAccesos !== null) caracteristicas.push(['Número de accesos', String(inmueble.numeroAccesos)]);
      if (inmueble.acondicionamiento) caracteristicas.push(['Acondicionamiento', inmueble.acondicionamiento]);
      if (caracteristicas.length > 0) this.bloque(doc, 'Características particulares', caracteristicas);

      this.bloque(doc, 'Propietario', [
        ['Nombre', `${inmueble.propietario.nombres} ${inmueble.propietario.apellidos}`],
        ['Identificación', inmueble.propietario.identificacion],
        ['Teléfono', inmueble.propietario.telefono],
        ['Correo', inmueble.propietario.email ?? 'No registrado'],
      ]);

      this.bloque(doc, 'Oficinas', [
        ['Responsable', inmueble.oficinaResponsable.nombre],
        ['Custodia de llaves', inmueble.oficinaLlaves?.nombre ?? 'En la oficina responsable'],
      ]);

      if (inmueble.descripcion) {
        this.titulo(doc, 'Descripción');
        doc.font('Helvetica').fontSize(10).fillColor('#333333')
          .text(inmueble.descripcion, { align: 'justify' }).moveDown(0.8);
      }

      this.tabla(
        doc, 'Visitas registradas',
        ['Fecha', 'Hora', 'Cliente', 'Estado'],
        [220, 70, 180, 90],
        inmueble.visitas
          .slice()
          .sort((a, b) => b.fecha.localeCompare(a.fecha))
          .map((v) => [v.fecha, v.hora.slice(0, 5), `${v.cliente.nombres} ${v.cliente.apellidos}`, v.estado]),
        'Sin visitas registradas.',
      );

      this.tabla(
        doc, 'Historial de contratos',
        ['Código', 'Vigencia', 'Arrendatario', 'Estado'],
        [80, 150, 190, 90],
        inmueble.contratos
          .slice()
          .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio))
          .map((c) => [
            c.codigo,
            `${c.fechaInicio} a ${c.fechaFin}`,
            `${c.arrendatario.nombres} ${c.arrendatario.apellidos}`,
            c.estado,
          ]),
        'Sin contratos registrados.',
      );

      this.titulo(doc, 'Galería');
      doc.font('Helvetica').fontSize(9).fillColor('#555555')
        .text(`${inmueble.imagenes.length} imagen(es) asociadas. Rutas públicas:`);
      inmueble.imagenes.forEach((img) => doc.text(`  · ${img.url}${img.esPrincipal ? '  (principal)' : ''}`));
    });
  }

  /** Estado de cuenta de un contrato, cuota por cuota. */
  async estadoCuentaPdf(id: number): Promise<Buffer> {
    const contrato = await this.dataSource.getRepository(Contrato).findOne({
      where: { id },
      relations: { pagos: true, garantia: true },
      order: { pagos: { periodo: 'ASC' } },
    });
    if (!contrato) throw new NotFoundException(`No existe el contrato ${id}`);

    const facturado = contrato.pagos.reduce((s, p) => s + p.valorMensual, 0);
    const cobrado = contrato.pagos.reduce((s, p) => s + p.abono, 0);
    const enMora = contrato.pagos.filter((p) => p.saldo > 0 && p.fechaVencimiento < hoyIso());

    return this.construirPdf(`Estado de cuenta ${contrato.codigo}`, (doc) => {
      this.bloque(doc, 'Contrato', [
        ['Código', contrato.codigo],
        ['Estado', contrato.estado],
        ['Vigencia', `${contrato.fechaInicio} a ${contrato.fechaFin}`],
        ['Inmueble', `${contrato.inmueble.referencia} — ${contrato.inmueble.direccion}`],
        ['Arrendatario', `${contrato.arrendatario.nombres} ${contrato.arrendatario.apellidos}`],
        ['Propietario', `${contrato.propietario.nombres} ${contrato.propietario.apellidos}`],
        ['Oficina', contrato.oficina.nombre],
        ['Canon mensual', this.moneda(contrato.canonMensual)],
        ['Día de vencimiento', `${contrato.diaVencimiento} de cada mes`],
      ]);

      this.bloque(doc, 'Resumen económico', [
        ['Cuotas generadas', String(contrato.pagos.length)],
        ['Total facturado', this.moneda(facturado)],
        ['Total cobrado', this.moneda(cobrado)],
        ['Saldo pendiente', this.moneda(facturado - cobrado)],
        ['Cuotas en mora', String(enMora.length)],
        ['Monto en mora', this.moneda(enMora.reduce((s, p) => s + p.saldo, 0))],
        ['Garantía en custodia', contrato.garantia ? this.moneda(contrato.garantia.saldoPorDevolver) : 'Sin garantía'],
      ]);

      this.tabla(
        doc, 'Detalle de cuotas',
        ['Cuota', 'Período', 'Vence', 'Valor', 'Abonado', 'Saldo', 'Estado'],
        [75, 55, 70, 60, 60, 60, 70],
        contrato.pagos.map((p) => [
          p.codigo, p.periodo, p.fechaVencimiento,
          this.moneda(p.valorMensual), this.moneda(p.abono), this.moneda(p.saldo), p.estado,
        ]),
        'Sin cuotas registradas.',
      );
    });
  }

  /** Resumen gerencial: indicadores del panel y los cuadros principales. */
  async resumenGerencialPdf(): Promise<Buffer> {
    const [indicadores, graficos, mora, porVencer] = await Promise.all([
      this.panel.indicadores(),
      this.panel.graficos(),
      this.consultas.arrendatariosConPagosVencidos(),
      this.consultas.contratosPorVencer(30),
    ]);

    return this.construirPdf('Resumen gerencial', (doc) => {
      this.bloque(doc, 'Cartera de inmuebles', [
        ['Inmuebles registrados', String(indicadores.inmuebles)],
        ['Disponibles', String(indicadores.disponibles)],
        ['Alquilados', String(indicadores.alquilados)],
        ['Tasa de ocupación', `${indicadores.tasa_ocupacion} %`],
        ['Publicados en venta', String(indicadores.en_venta)],
        ['Publicados en alquiler', String(indicadores.en_alquiler)],
      ]);

      this.bloque(doc, 'Contratos y cobranza', [
        ['Contratos activos', String(indicadores.contratos_activos)],
        ['Vencen en 30 días', String(indicadores.contratos_por_vencer)],
        ['Canon mensual vigente', this.moneda(indicadores.canon_mensual_vigente)],
        [`Facturado ${indicadores.periodo_actual}`, this.moneda(indicadores.facturado_mes_actual)],
        [`Cobrado ${indicadores.periodo_actual}`, this.moneda(indicadores.cobrado_mes_actual)],
        ['Tasa de cobranza del mes', `${indicadores.tasa_cobranza_mes} %`],
        ['Cartera vencida', this.moneda(indicadores.cartera_vencida)],
        ['Garantías en custodia', this.moneda(indicadores.garantias_en_custodia)],
      ]);

      this.tabla(
        doc, 'Inmuebles por ciudad', ['Ciudad', 'Inmuebles'], [260, 100],
        graficos.porCiudad.map((s) => [s.etiqueta, String(s.valor)]), 'Sin datos.',
      );

      this.tabla(
        doc, 'Contratos activos por oficina', ['Oficina', 'Contratos'], [320, 100],
        graficos.porOficina.map((s) => [s.etiqueta, String(s.valor)]), 'Sin datos.',
      );

      this.tabla(
        doc, 'Contratos que vencen en los próximos 30 días',
        ['Contrato', 'Fin', 'Inmueble', 'Arrendatario'], [75, 75, 80, 220],
        (porVencer.datos as Fila[]).map((f) => [
          String(f.codigo), String(f.fin), String(f.inmueble), String(f.arrendatario),
        ]),
        'Ningún contrato vence en los próximos 30 días.',
      );

      this.tabla(
        doc, 'Arrendatarios con pagos vencidos',
        ['Arrendatario', 'Cuotas', 'Deuda', 'Atraso'], [230, 60, 90, 70],
        (mora.datos as Fila[]).map((f) => [
          String(f.arrendatario), String(f.cuotas_vencidas),
          this.moneda(Number(f.deuda_total)), `${f.dias_de_atraso} días`,
        ]),
        'No hay cuotas vencidas.',
      );
    });
  }

  // ------------------------------------------------------- apoyo: Excel

  private async construirExcel(
    titulo: string, nombreHoja: string, filas: Fila[], columnas: Columna[],
  ): Promise<Buffer> {
    const libro = new ExcelJS.Workbook();
    libro.creator = 'InmoGestión 360';
    libro.created = new Date();

    const hoja = libro.addWorksheet(nombreHoja, {
      views: [{ state: 'frozen', ySplit: 3 }],
      pageSetup: { orientation: 'landscape', fitToPage: true },
    });

    // Título en la primera fila, combinando el ancho de la tabla.
    hoja.mergeCells(1, 1, 1, columnas.length);
    const celdaTitulo = hoja.getCell(1, 1);
    celdaTitulo.value = `${titulo} — generado el ${hoyIso()}`;
    celdaTitulo.font = { bold: true, size: 13, color: { argb: 'FF1F3B2C' } };
    celdaTitulo.alignment = { vertical: 'middle' };
    hoja.getRow(1).height = 24;

    hoja.columns = columnas.map((c) => ({ key: c.clave, width: c.ancho }));

    const encabezado = hoja.getRow(3);
    columnas.forEach((columna, indice) => {
      const celda = encabezado.getCell(indice + 1);
      celda.value = columna.encabezado;
      celda.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F6F54' } };
      celda.alignment = { vertical: 'middle', wrapText: true };
      celda.border = { bottom: { style: 'thin', color: { argb: 'FF0F3D2E' } } };
    });
    encabezado.height = 22;

    filas.forEach((fila) => {
      const agregada = hoja.addRow(columnas.map((c) => fila[c.clave] ?? null));
      columnas.forEach((columna, indice) => {
        if (columna.formato) agregada.getCell(indice + 1).numFmt = columna.formato;
      });
    });

    hoja.autoFilter = {
      from: { row: 3, column: 1 },
      to: { row: 3 + filas.length, column: columnas.length },
    };

    return Buffer.from(await libro.xlsx.writeBuffer());
  }

  // --------------------------------------------------------- apoyo: PDF

  private construirPdf(titulo: string, contenido: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
    return new Promise((resolver, rechazar) => {
      const doc = new PDFDocument({ size: 'A4', margin: 42, info: { Title: titulo, Author: 'InmoGestión 360' } });
      const partes: Buffer[] = [];

      doc.on('data', (parte: Buffer) => partes.push(parte));
      doc.on('end', () => resolver(Buffer.concat(partes)));
      doc.on('error', rechazar);

      // Cabecera
      doc.rect(0, 0, doc.page.width, 74).fill('#1f6f54');
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(17).text('InmoGestión 360', 42, 22);
      doc.font('Helvetica').fontSize(10).text(titulo, 42, 46);
      doc.font('Helvetica').fontSize(9)
        .text(`Generado el ${hoyIso()}`, 42, 46, { width: doc.page.width - 84, align: 'right' });
      doc.fillColor('#000000').moveDown(3);
      doc.y = 96;

      contenido(doc);

      doc.end();
    });
  }

  private titulo(doc: PDFKit.PDFDocument, texto: string): void {
    this.saltoSiHaceFalta(doc, 60);
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1f6f54').text(texto.toUpperCase());
    doc.moveTo(doc.x, doc.y + 2).lineTo(doc.page.width - 42, doc.y + 2)
      .strokeColor('#cfd9d3').lineWidth(1).stroke();
    doc.moveDown(0.5);
  }

  /** Bloque de pares etiqueta/valor en dos columnas. */
  private bloque(doc: PDFKit.PDFDocument, titulo: string, pares: [string, string][]): void {
    this.titulo(doc, titulo);
    doc.fontSize(10);
    for (const [etiqueta, valor] of pares) {
      this.saltoSiHaceFalta(doc, 24);
      const y = doc.y;
      doc.font('Helvetica-Bold').fillColor('#444444').text(`${etiqueta}:`, 42, y, { width: 150 });
      doc.font('Helvetica').fillColor('#111111').text(valor, 196, y, { width: doc.page.width - 240 });
      doc.y = Math.max(doc.y, y + 14);
    }
    doc.moveDown(0.4);
  }

  private tabla(
    doc: PDFKit.PDFDocument, titulo: string, encabezados: string[],
    anchos: number[], filas: string[][], vacio: string,
  ): void {
    this.titulo(doc, titulo);

    if (filas.length === 0) {
      doc.font('Helvetica-Oblique').fontSize(9).fillColor('#777777').text(vacio).moveDown(0.6);
      return;
    }

    const dibujarEncabezado = () => {
      const y = doc.y;
      doc.rect(42, y - 2, anchos.reduce((a, b) => a + b, 0), 16).fill('#e8efea');
      let x = 42;
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#1f3b2c');
      encabezados.forEach((texto, indice) => {
        doc.text(texto, x + 4, y + 2, { width: anchos[indice] - 8, lineBreak: false });
        x += anchos[indice];
      });
      doc.y = y + 18;
    };

    dibujarEncabezado();

    doc.font('Helvetica').fontSize(8.5).fillColor('#222222');
    filas.forEach((fila, indiceFila) => {
      if (doc.y > doc.page.height - 70) {
        doc.addPage();
        doc.y = 56;
        dibujarEncabezado();
        doc.font('Helvetica').fontSize(8.5).fillColor('#222222');
      }
      const y = doc.y;
      if (indiceFila % 2 === 1) {
        doc.rect(42, y - 2, anchos.reduce((a, b) => a + b, 0), 14).fill('#f6f8f7').fillColor('#222222');
      }
      let x = 42;
      fila.forEach((texto, indice) => {
        doc.text(texto, x + 4, y, { width: anchos[indice] - 8, lineBreak: false, ellipsis: true });
        x += anchos[indice];
      });
      doc.y = y + 14;
    });

    doc.moveDown(0.6);
  }

  private saltoSiHaceFalta(doc: PDFKit.PDFDocument, alto: number): void {
    if (doc.y > doc.page.height - alto - 42) {
      doc.addPage();
      doc.y = 56;
    }
  }

  private moneda(valor: number): string {
    return `$ ${valor.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /** Expuesto para que el controlador nombre los archivos con coherencia. */
  nombreArchivo(base: string, extension: string): string {
    return `${base}-${hoyIso()}.${extension}`;
  }

}
