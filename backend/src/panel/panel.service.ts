import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { hoyIso, periodoActual, sumarDias } from '../comun/fechas.js';
import { Disponibilidad, EstadoContrato, Modalidad } from '../comun/tipos.js';

/** Punto de una serie para los gráficos: una etiqueta y su valor. */
export interface Serie {
  etiqueta: string;
  valor: number;
}

/**
 * Indicadores y series del panel de administración (RF-23). Todo se calcula en
 * la base de datos: el frontend solo dibuja lo que recibe.
 */
@Injectable()
export class PanelService {
  constructor(private readonly dataSource: DataSource) {}

  async resumen() {
    const [indicadores, graficos] = await Promise.all([this.indicadores(), this.graficos()]);
    return { generadoEn: new Date().toISOString(), indicadores, graficos };
  }

  /** Tarjetas numéricas de la parte superior del panel. */
  async indicadores() {
    const [fila] = await this.dataSource.query(
      `SELECT
         (SELECT COUNT(*)::int FROM inmuebles) AS inmuebles,
         (SELECT COUNT(*)::int FROM inmuebles WHERE disponibilidad = $1) AS disponibles,
         (SELECT COUNT(*)::int FROM inmuebles WHERE disponibilidad = $2) AS alquilados,
         (SELECT COUNT(*)::int FROM inmuebles WHERE modalidad IN ($3, $5)) AS en_venta,
         (SELECT COUNT(*)::int FROM inmuebles WHERE modalidad IN ($4, $5)) AS en_alquiler,
         (SELECT COUNT(*)::int FROM propietarios) AS propietarios,
         (SELECT COUNT(*)::int FROM arrendatarios) AS arrendatarios,
         (SELECT COUNT(*)::int FROM clientes) AS clientes,
         (SELECT COUNT(*)::int FROM oficinas WHERE activa) AS oficinas_activas,
         (SELECT COUNT(*)::int FROM visitas) AS visitas,
         (SELECT COUNT(*)::int FROM visitas WHERE fecha >= CURRENT_DATE AND estado = 'Programada') AS visitas_proximas,
         (SELECT COUNT(*)::int FROM contratos WHERE "eliminadoEn" IS NULL) AS contratos,
         (SELECT COUNT(*)::int FROM contratos WHERE "eliminadoEn" IS NULL AND estado = $6) AS contratos_activos,
         (SELECT COUNT(*)::int FROM contratos WHERE "eliminadoEn" IS NULL AND estado = $6
            AND "fechaFin" BETWEEN CURRENT_DATE AND $7::date) AS contratos_por_vencer,
         (SELECT COALESCE(SUM("canonMensual"), 0)::float FROM contratos
            WHERE "eliminadoEn" IS NULL AND estado = $6) AS canon_mensual_vigente,
         (SELECT COALESCE(SUM(abono), 0)::float FROM pagos WHERE periodo = $8) AS cobrado_mes_actual,
         (SELECT COALESCE(SUM("valorMensual"), 0)::float FROM pagos WHERE periodo = $8) AS facturado_mes_actual,
         (SELECT COALESCE(SUM(saldo), 0)::float FROM pagos
            WHERE saldo > 0 AND "fechaVencimiento" < CURRENT_DATE) AS cartera_vencida,
         (SELECT COUNT(*)::int FROM pagos WHERE saldo > 0 AND "fechaVencimiento" < CURRENT_DATE) AS cuotas_vencidas,
         (SELECT COALESCE(SUM("saldoPorDevolver"), 0)::float FROM garantias) AS garantias_en_custodia`,
      [
        Disponibilidad.DISPONIBLE, Disponibilidad.ALQUILADO,
        Modalidad.VENTA, Modalidad.ALQUILER, Modalidad.AMBAS,
        EstadoContrato.ACTIVO, sumarDias(hoyIso(), 30), periodoActual(),
      ],
    );

    const ocupacion = fila.inmuebles === 0 ? 0 : Math.round((fila.alquilados / fila.inmuebles) * 10000) / 100;
    const cobranza = fila.facturado_mes_actual === 0
      ? 0
      : Math.round((fila.cobrado_mes_actual / fila.facturado_mes_actual) * 10000) / 100;

    return {
      ...fila,
      periodo_actual: periodoActual(),
      tasa_ocupacion: ocupacion,
      tasa_cobranza_mes: cobranza,
    };
  }

  /** Las cinco series que alimentan los gráficos del panel. */
  async graficos() {
    const [porCiudad, porTipo, visitasPorEstado, contratosPorEstado, ingresosMensuales, porOficina] =
      await Promise.all([
        this.inmueblesPorCiudad(),
        this.inmueblesPorTipo(),
        this.visitasPorEstado(),
        this.contratosPorEstado(),
        this.ingresosUltimosMeses(12),
        this.contratosActivosPorOficina(),
      ]);

    return { porCiudad, porTipo, visitasPorEstado, contratosPorEstado, ingresosMensuales, porOficina };
  }

  inmueblesPorCiudad(): Promise<Serie[]> {
    return this.dataSource.query(
      `SELECT ciudad AS etiqueta, COUNT(*)::int AS valor
       FROM inmuebles GROUP BY ciudad ORDER BY valor DESC, ciudad ASC`,
    );
  }

  inmueblesPorTipo(): Promise<Serie[]> {
    return this.dataSource.query(
      `SELECT tipo AS etiqueta, COUNT(*)::int AS valor
       FROM inmuebles GROUP BY tipo ORDER BY valor DESC, tipo ASC`,
    );
  }

  visitasPorEstado(): Promise<Serie[]> {
    return this.dataSource.query(
      `SELECT estado AS etiqueta, COUNT(*)::int AS valor
       FROM visitas GROUP BY estado ORDER BY valor DESC`,
    );
  }

  contratosPorEstado(): Promise<Serie[]> {
    return this.dataSource.query(
      `SELECT estado AS etiqueta, COUNT(*)::int AS valor
       FROM contratos WHERE "eliminadoEn" IS NULL GROUP BY estado ORDER BY valor DESC`,
    );
  }

  /** Serie temporal de lo cobrado frente a lo facturado en los últimos N meses. */
  ingresosUltimosMeses(meses = 12) {
    return this.dataSource.query(
      `SELECT periodo AS etiqueta,
              SUM(abono)::float AS valor,
              SUM("valorMensual")::float AS facturado,
              SUM(saldo)::float AS por_cobrar
       FROM pagos
       WHERE "fechaVencimiento" >= (date_trunc('month', CURRENT_DATE) - ($1 || ' months')::interval)
       GROUP BY periodo
       ORDER BY periodo ASC`,
      [meses],
    );
  }

  contratosActivosPorOficina(): Promise<Serie[]> {
    return this.dataSource.query(
      `SELECT o.nombre AS etiqueta, COUNT(c.id)::int AS valor
       FROM oficinas o
       LEFT JOIN contratos c ON c."oficinaId" = o.id AND c."eliminadoEn" IS NULL AND c.estado = $1
       GROUP BY o.nombre ORDER BY valor DESC, o.nombre ASC`,
      [EstadoContrato.ACTIVO],
    );
  }
}
