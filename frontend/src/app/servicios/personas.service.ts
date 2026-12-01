import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { Arrendatario, Cliente, Contrato, Oficina, Propietario, RespuestaPaginada } from '../modelos/modelos';

/** Operaciones comunes a los catálogos simples (listar, catálogo y CRUD). */
abstract class RecursoBase<T> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly base: string;

  listar(filtros: Record<string, unknown>): Observable<RespuestaPaginada<T>> {
    return this.http.get<RespuestaPaginada<T>>(this.base, { params: aParametros(filtros) });
  }

  catalogo(): Observable<T[]> {
    return this.http.get<T[]>(`${this.base}/catalogo`);
  }

  obtener(id: number): Observable<T> {
    return this.http.get<T>(`${this.base}/${id}`);
  }

  crear(cuerpo: Record<string, unknown>): Observable<T> {
    return this.http.post<T>(this.base, cuerpo);
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<T> {
    return this.http.patch<T>(`${this.base}/${id}`, cuerpo);
  }

  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.base}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class OficinasService extends RecursoBase<Oficina> {
  protected readonly base = `${API}/oficinas`;
}

@Injectable({ providedIn: 'root' })
export class PropietariosService extends RecursoBase<Propietario> {
  protected readonly base = `${API}/propietarios`;
}

@Injectable({ providedIn: 'root' })
export class ClientesService extends RecursoBase<Cliente> {
  protected readonly base = `${API}/clientes`;
}

@Injectable({ providedIn: 'root' })
export class ArrendatariosService extends RecursoBase<Arrendatario> {
  protected readonly base = `${API}/arrendatarios`;

  historial(id: number): Observable<Contrato[]> {
    return this.http.get<Contrato[]>(`${this.base}/${id}/historial`);
  }
}
