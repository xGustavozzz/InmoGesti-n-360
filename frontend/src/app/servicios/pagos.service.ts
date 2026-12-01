import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { EstadoCuenta, Garantia, Pago, RespuestaPaginada } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class PagosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/pagos`;

  listar(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Pago>> {
    return this.http.get<RespuestaPaginada<Pago>>(this.base, { params: aParametros(filtros) });
  }

  /** Portal del arrendatario: solo sus propias cuotas. */
  misPagos(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Pago>> {
    return this.http.get<RespuestaPaginada<Pago>>(`${this.base}/mis-pagos`, { params: aParametros(filtros) });
  }

  estadoCuenta(contratoId: number): Observable<EstadoCuenta> {
    return this.http.get<EstadoCuenta>(`${this.base}/estado-cuenta/${contratoId}`);
  }

  registrar(id: number, cuerpo: Record<string, unknown>): Observable<Pago> {
    return this.http.patch<Pago>(`${this.base}/${id}/registrar`, cuerpo);
  }

  actualizarVencidas(): Observable<{ actualizadas: number }> {
    return this.http.post<{ actualizadas: number }>(`${this.base}/actualizar-vencidas`, {});
  }
}

@Injectable({ providedIn: 'root' })
export class GarantiasService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/garantias`;

  listar(): Observable<Garantia[]> {
    return this.http.get<Garantia[]>(this.base);
  }

  resumen(): Observable<{
    garantias: number; totalRecibido: number; totalDescuentos: number;
    totalDevuelto: number; saldoEnCustodia: number;
  }> {
    return this.http.get<{
      garantias: number; totalRecibido: number; totalDescuentos: number;
      totalDevuelto: number; saldoEnCustodia: number;
    }>(`${this.base}/resumen`);
  }

  porContrato(contratoId: number): Observable<Garantia> {
    return this.http.get<Garantia>(`${this.base}/contrato/${contratoId}`);
  }

  registrarMovimiento(id: number, cuerpo: Record<string, unknown>): Observable<Garantia> {
    return this.http.post<Garantia>(`${this.base}/${id}/movimientos`, cuerpo);
  }
}
