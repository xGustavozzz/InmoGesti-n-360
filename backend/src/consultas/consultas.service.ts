import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { CasasDisponiblesDto, RangoFechasDto } from './dto/consultas.dto.js';
import { hoyIso, sumarDias } from '../comun/fechas.js';
import { Disponibilidad, EstadoContrato, EstadoPago, TipoInmueble } from '../comun/tipos.js';

/**
 * Las diez consultas obligatorias del caso (sección 13.1). Se resuelven con SQL
 * directo porque son agregaciones de varias tablas: así queda explícito el
 * cálculo que se está demostrando y se evita traer filas de más al servidor.
 */
@Injectable()
export class ConsultasService {
  constructor(private readonly dataSource: DataSource) {}

  /** 1. Casas disponibles por ciudad y rango de precios. */
  async casasDisponibles(filtro: CasasDisponiblesDto) {
    const datos = await this.dataSource.query(
      `SELECT i.id, i.referencia, i.ciudad, i.canton, i.zona, i.direccion,
              i."superficieM2"::float AS superficie_m2, i.habitaciones, i.banos,
              i.modalidad, i."precioVenta"::float AS precio_venta,
              i."precioAlquiler"::float AS precio_alquiler,
              p.nombres || ' ' || p.apellidos AS propietario,
              o.nombre AS oficina_responsable
       FROM inmuebles i
       JOIN propietarios p ON p.id = i."propietarioId"
       JOIN oficinas o ON o.id = i."oficinaResponsableId"
       WHERE i.tipo = $1
         AND i.disponibilidad = $2
         AND ($3::text IS NULL OR i.ciudad ILIKE $3)
         AND ($4::numeric IS NULL OR COALESCE(i."precioVenta", i."precioAlquiler") >= $4)
         AND ($5::numeric IS NULL OR COALESCE(i."precioVenta", i."precioAlquiler") <= $5)
       ORDER BY COALESCE(i."precioVenta", i."precioAlquiler") ASC`,
      [TipoInmueble.CASA, Disponibilidad.DISPONIBLE, filtro.ciudad ?? null, filtro.precioMin ?? null, filtro.precioMax ?? null],
    );
    return { consulta: 'Casas disponibles por ciudad y rango de precios', filtro, total: datos.length, datos };
  }

  /** 2. Inmuebles actualmente alquilados, con su arrendatario y canon vigente. */
  async inmueblesAlquilados() {
    const datos = await this.dataSource.query(
      `SELECT i.id, i.referencia, i.tipo, i.ciudad, i.zona,
              c.codigo AS contrato, c."fechaInicio"::text AS inicio, c."fechaFin"::text AS fin,
              c."canonMensual"::float AS canon_mensual,
              a.nombres || ' ' || a.apellidos AS arrendatario, a.telefono,
              o.nombre AS oficina
       FROM contratos c
       JOIN inmuebles i ON i.id = c."inmuebleId"
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       JOIN oficinas o ON o.id = c."oficinaId"
       WHERE c.estado = $1 AND c."eliminadoEn" IS NULL
       ORDER BY i.referencia`,
      [EstadoContrato.ACTIVO],
    );
    return { consulta: 'Inmuebles actualmente alquilados', total: datos.length, datos };
  }

  /** 3. Contratos que vencerán en los próximos N días (30 por omisión). */
  async contratosPorVencer(dias = 30) {
    const hasta = sumarDias(hoyIso(), dias);
    const datos = await this.dataSource.query(
      `SELECT c.id, c.codigo, c."fechaInicio"::text AS inicio, c."fechaFin"::text AS fin,
              (c."fechaFin" - CURRENT_DATE) AS dias_restantes,
              c."canonMensual"::float AS canon_mensual,
              i.referencia AS inmueble, i.tipo, i.ciudad,
              a.nombres || ' ' || a.apellidos AS arrendatario, a.telefono, a.email,
              o.nombre AS oficina
       FROM contratos c
       JOIN inmuebles i ON i.id = c."inmuebleId"
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       JOIN oficinas o ON o.id = c."oficinaId"
       WHERE c.estado = $1 AND c."eliminadoEn" IS NULL
         AND c."fechaFin" BETWEEN CURRENT_DATE AND $2::date
       ORDER BY c."fechaFin" ASC`,
      [EstadoContrato.ACTIVO, hasta],
    );
    return { consulta: `Contratos que vencen en los próximos ${dias} días`, hasta, total: datos.length, datos };
  }

  /** 4. Arrendatarios con pagos vencidos, con su deuda acumulada. */
  async arrendatariosConPagosVencidos() {
    const datos = await this.dataSource.query(
      `SELECT a.id, a.identificacion, a.nombres || ' ' || a.apellidos AS arrendatario,
              a.telefono, a.email,
              COUNT(p.id)::int AS cuotas_vencidas,
              SUM(p.saldo)::float AS deuda_total,
              MIN(p."fechaVencimiento")::text AS vencimiento_mas_antiguo,
              (CURRENT_DATE - MIN(p."fechaVencimiento")) AS dias_de_atraso
       FROM pagos p
       JOIN contratos c ON c.id = p."contratoId" AND c."eliminadoEn" IS NULL
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       WHERE p.saldo > 0 AND p."fechaVencimiento" < CURRENT_DATE
       GROUP BY a.id, a.identificacion, a.nombres, a.apellidos, a.telefono, a.email
       ORDER BY deuda_total DESC`,
    );
    return { consulta: 'Arrendatarios con pagos vencidos', total: datos.length, datos };
  }

  /** 5. Ingresos por período: lo efectivamente cobrado mes a mes. */
  async ingresosPorPeriodo(rango: RangoFechasDto) {
    const { desde, hasta } = this.rangoConPredeterminados(rango);
    const datos = await this.dataSource.query(
      `SELECT p.periodo,
              COUNT(*)::int AS cuotas,
              SUM(p."valorMensual")::float AS facturado,
              SUM(p.abono)::float AS cobrado,
              SUM(p.saldo)::float AS por_cobrar,
              ROUND((SUM(p.abono) / NULLIF(SUM(p."valorMensual"), 0)) * 100, 2)::float AS porcentaje_cobrado
       FROM pagos p
       JOIN contratos c ON c.id = p."contratoId" AND c."eliminadoEn" IS NULL
       WHERE p."fechaVencimiento" BETWEEN $1::date AND $2::date
       GROUP BY p.periodo
       ORDER BY p.periodo ASC`,
      [desde, hasta],
    );

    const totales = datos.reduce(
      (acumulado: { facturado: number; cobrado: number; porCobrar: number }, fila: Record<string, number>) => ({
        facturado: acumulado.facturado + fila.facturado,
        cobrado: acumulado.cobrado + fila.cobrado,
        porCobrar: acumulado.porCobrar + fila.por_cobrar,
      }),
      { facturado: 0, cobrado: 0, porCobrar: 0 },
    );

    return { consulta: 'Ingresos por período', desde, hasta, totales, datos };
  }

  /** 6. Historial de alquileres de un inmueble. */
  async historialPorInmueble(inmuebleId: number) {
    const datos = await this.dataSource.query(
      `SELECT c.id, c.codigo, c.estado,
              c."fechaInicio"::text AS inicio, c."fechaFin"::text AS fin,
              (c."fechaFin" - c."fechaInicio" + 1) AS dias,
              c."canonMensual"::float AS canon_mensual,
              a.nombres || ' ' || a.apellidos AS arrendatario,
              COALESCE(SUM(p.abono), 0)::float AS total_cobrado,
              COALESCE(SUM(p.saldo), 0)::float AS saldo_pendiente
       FROM contratos c
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       LEFT JOIN pagos p ON p."contratoId" = c.id
       WHERE c."inmuebleId" = $1 AND c."eliminadoEn" IS NULL
       GROUP BY c.id, c.codigo, c.estado, c."fechaInicio", c."fechaFin", c."canonMensual", a.nombres, a.apellidos
       ORDER BY c."fechaInicio" DESC`,
      [inmuebleId],
    );
    const [inmueble] = await this.dataSource.query(
      `SELECT id, referencia, tipo, ciudad, zona, disponibilidad FROM inmuebles WHERE id = $1`,
      [inmuebleId],
    );
    return { consulta: 'Historial de alquileres por inmueble', inmueble, total: datos.length, datos };
  }

  /** 7. Oficinas ordenadas por número de contratos activos. */
  async oficinasPorContratosActivos() {
    const datos = await this.dataSource.query(
      `SELECT o.id, o.nombre, o.canton, o.ciudad,
              COUNT(c.id) FILTER (WHERE c.estado = $1)::int AS contratos_activos,
              COUNT(c.id)::int AS contratos_totales,
              COALESCE(SUM(c."canonMensual") FILTER (WHERE c.estado = $1), 0)::float AS canon_mensual_gestionado,
              (SELECT COUNT(*)::int FROM inmuebles i WHERE i."oficinaResponsableId" = o.id) AS inmuebles_a_cargo
       FROM oficinas o
       LEFT JOIN contratos c ON c."oficinaId" = o.id AND c."eliminadoEn" IS NULL
       GROUP BY o.id, o.nombre, o.canton, o.ciudad
       ORDER BY contratos_activos DESC, canon_mensual_gestionado DESC`,
      [EstadoContrato.ACTIVO],
    );
    return { consulta: 'Oficinas con mayor número de contratos activos', total: datos.length, datos };
  }

  /** 8. Pagos pendientes por arrendatario (incluye no vencidos). */
  async pagosPendientesPorArrendatario() {
    const datos = await this.dataSource.query(
      `SELECT a.id, a.identificacion, a.nombres || ' ' || a.apellidos AS arrendatario, a.telefono,
              COUNT(p.id)::int AS cuotas_con_saldo,
              COUNT(p.id) FILTER (WHERE p."fechaVencimiento" < CURRENT_DATE)::int AS cuotas_vencidas,
              SUM(p.saldo)::float AS saldo_total,
              MIN(p."fechaVencimiento")::text AS proximo_vencimiento
       FROM pagos p
       JOIN contratos c ON c.id = p."contratoId" AND c."eliminadoEn" IS NULL
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       WHERE p.saldo > 0 AND p.estado <> $1
       GROUP BY a.id, a.identificacion, a.nombres, a.apellidos, a.telefono
       ORDER BY saldo_total DESC`,
      [EstadoPago.PAGADO],
    );
    return { consulta: 'Pagos pendientes por arrendatario', total: datos.length, datos };
  }

  /**
   * 9. Inmuebles con mayor ocupación en un período: días que estuvieron bajo
   * contrato dentro del rango, recortando cada contrato a los límites pedidos.
   */
  async inmueblesMayorOcupacion(rango: RangoFechasDto) {
    const { desde, hasta } = this.rangoConPredeterminados(rango);
    const datos = await this.dataSource.query(
      `WITH rango AS (SELECT $1::date AS desde, $2::date AS hasta),
            ocupacion AS (
              SELECT c."inmuebleId",
                     SUM(
                       LEAST(c."fechaFin", r.hasta) - GREATEST(c."fechaInicio", r.desde) + 1
                     )::int AS dias_ocupados,
                     COUNT(*)::int AS contratos
              FROM contratos c
              CROSS JOIN rango r
              WHERE c."eliminadoEn" IS NULL
                AND c.estado IN ($3, $4)
                AND c."fechaInicio" <= r.hasta
                AND c."fechaFin" >= r.desde
              GROUP BY c."inmuebleId"
            )
       SELECT i.id, i.referencia, i.tipo, i.ciudad, i.zona, i.disponibilidad,
              oc.contratos, oc.dias_ocupados,
              (SELECT hasta - desde + 1 FROM rango) AS dias_del_periodo,
              ROUND(oc.dias_ocupados * 100.0 / (SELECT hasta - desde + 1 FROM rango), 2)::float AS porcentaje_ocupacion
       FROM ocupacion oc
       JOIN inmuebles i ON i.id = oc."inmuebleId"
       ORDER BY oc.dias_ocupados DESC, i.referencia ASC`,
      [desde, hasta, EstadoContrato.ACTIVO, EstadoContrato.FINALIZADO],
    );
    return { consulta: 'Inmuebles con mayor ocupación durante un período', desde, hasta, total: datos.length, datos };
  }

  /** 10. Garantías con saldo pendiente de devolución. */
  async garantiasPendientesDevolucion() {
    const datos = await this.dataSource.query(
      `SELECT g.id, g."valorRecibido"::float AS valor_recibido,
              g."totalDescuentos"::float AS total_descuentos,
              g."totalDevuelto"::float AS total_devuelto,
              g."saldoPorDevolver"::float AS saldo_por_devolver,
              g."fechaRecepcion"::text AS fecha_recepcion,
              c.codigo AS contrato, c.estado AS estado_contrato, c."fechaFin"::text AS fin_contrato,
              i.referencia AS inmueble,
              a.nombres || ' ' || a.apellidos AS arrendatario, a.telefono,
              CASE
                WHEN c.estado = $1 THEN 'Por devolver: el contrato ya terminó'
                ELSE 'En custodia: contrato vigente'
              END AS situacion
       FROM garantias g
       JOIN contratos c ON c.id = g.contrato_id AND c."eliminadoEn" IS NULL
       JOIN inmuebles i ON i.id = c."inmuebleId"
       JOIN arrendatarios a ON a.id = c."arrendatarioId"
       WHERE g."saldoPorDevolver" > 0
       ORDER BY (c.estado = $1) DESC, c."fechaFin" ASC`,
      [EstadoContrato.FINALIZADO],
    );
    const saldoTotal = datos.reduce((s: number, f: { saldo_por_devolver: number }) => s + f.saldo_por_devolver, 0);
    return { consulta: 'Garantías pendientes de devolución', total: datos.length, saldoTotal, datos };
  }

  /** Sin rango explícito se usa el año en curso hasta hoy. */
  private rangoConPredeterminados(rango: RangoFechasDto): { desde: string; hasta: string } {
    const hoy = hoyIso();
    return {
      desde: rango.desde ?? `${hoy.slice(0, 4)}-01-01`,
      hasta: rango.hasta ?? hoy,
    };
  }
}
