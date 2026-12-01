import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { Graficos, Indicadores, ResultadoConsulta, ResumenPanel } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class PanelService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/panel`;

  resumen(): Observable<ResumenPanel> {
    return this.http.get<ResumenPanel>(this.base);
  }

  indicadores(): Observable<Indicadores> {
    return this.http.get<Indicadores>(`${this.base}/indicadores`);
  }

  graficos(): Observable<Graficos> {
    return this.http.get<Graficos>(`${this.base}/graficos`);
  }
}

/** Las diez consultas obligatorias del caso. */
@Injectable({ providedIn: 'root' })
export class ConsultasService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/consultas`;

  casasDisponibles(filtros: Record<string, unknown>): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/casas-disponibles`, { params: aParametros(filtros) });
  }

  inmueblesAlquilados(): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/inmuebles-alquilados`);
  }

  contratosPorVencer(dias: number): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/contratos-por-vencer`, { params: { dias } });
  }

  arrendatariosConMora(): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/arrendatarios-con-mora`);
  }

  ingresosPorPeriodo(filtros: Record<string, unknown>): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/ingresos-por-periodo`, { params: aParametros(filtros) });
  }

  historialInmueble(inmuebleId: number): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/historial-inmueble/${inmuebleId}`);
  }

  oficinasPorContratos(): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/oficinas-por-contratos`);
  }

  pagosPendientesPorArrendatario(): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/pagos-pendientes-por-arrendatario`);
  }

  mayorOcupacion(filtros: Record<string, unknown>): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/mayor-ocupacion`, { params: aParametros(filtros) });
  }

  garantiasPendientes(): Observable<ResultadoConsulta> {
    return this.http.get<ResultadoConsulta>(`${this.base}/garantias-pendientes`);
  }
}
