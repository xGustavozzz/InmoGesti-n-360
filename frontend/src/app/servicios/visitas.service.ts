import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { RespuestaPaginada, Visita } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class VisitasService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/visitas`;

  listar(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Visita>> {
    return this.http.get<RespuestaPaginada<Visita>>(this.base, { params: aParametros(filtros) });
  }

  agenda(desde: string, hasta: string): Observable<Visita[]> {
    return this.http.get<Visita[]>(`${this.base}/agenda`, { params: { desde, hasta } });
  }

  crear(cuerpo: Record<string, unknown>): Observable<Visita> {
    return this.http.post<Visita>(this.base, cuerpo);
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<Visita> {
    return this.http.patch<Visita>(`${this.base}/${id}`, cuerpo);
  }

  cancelar(id: number, motivo?: string): Observable<Visita> {
    return this.http.patch<Visita>(`${this.base}/${id}/cancelar`, { motivo });
  }

  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.base}/${id}`);
  }
}
