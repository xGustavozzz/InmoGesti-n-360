import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { Contrato, RespuestaPaginada } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class ContratosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/contratos`;

  listar(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Contrato>> {
    return this.http.get<RespuestaPaginada<Contrato>>(this.base, { params: aParametros(filtros) });
  }

  /** Portal del arrendatario: solo sus propios contratos. */
  misContratos(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Contrato>> {
    return this.http.get<RespuestaPaginada<Contrato>>(`${this.base}/mis-contratos`, { params: aParametros(filtros) });
  }

  proximosAVencer(dias = 30): Observable<Contrato[]> {
    return this.http.get<Contrato[]>(`${this.base}/proximos-a-vencer`, { params: { dias } });
  }

  obtener(id: number): Observable<Contrato> {
    return this.http.get<Contrato>(`${this.base}/${id}`);
  }

  crear(cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.http.post<Contrato>(this.base, cuerpo);
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.http.patch<Contrato>(`${this.base}/${id}`, cuerpo);
  }

  activar(id: number): Observable<Contrato> {
    return this.http.patch<Contrato>(`${this.base}/${id}/activar`, {});
  }

  finalizar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.http.patch<Contrato>(`${this.base}/${id}/finalizar`, cuerpo);
  }

  cancelar(id: number, motivo?: string): Observable<Contrato> {
    return this.http.patch<Contrato>(`${this.base}/${id}/cancelar`, { motivo });
  }

  renovar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.http.post<Contrato>(`${this.base}/${id}/renovar`, cuerpo);
  }

  archivar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.base}/${id}`);
  }
}
