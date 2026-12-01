import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API } from '../nucleo/api';
import { Usuario } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/usuarios`;

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.base);
  }

  crear(cuerpo: Record<string, unknown>): Observable<Usuario> {
    return this.http.post<Usuario>(this.base, cuerpo);
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.base}/${id}`, cuerpo);
  }

  desactivar(id: number): Observable<Usuario> {
    return this.http.delete<Usuario>(`${this.base}/${id}`);
  }

  cambiarMiPassword(passwordActual: string, passwordNueva: string): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.base}/mi-password`, { passwordActual, passwordNueva });
  }
}
