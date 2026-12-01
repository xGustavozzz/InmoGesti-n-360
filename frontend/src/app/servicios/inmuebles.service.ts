import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API, aParametros } from '../nucleo/api';
import { Contrato, Disponibilidadrango, ImagenInmueble, Inmueble, RespuestaPaginada } from '../modelos/modelos';
import { Disponibilidad } from '../modelos/tipos';

@Injectable({ providedIn: 'root' })
export class InmueblesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/inmuebles`;

  listar(filtros: Record<string, unknown>): Observable<RespuestaPaginada<Inmueble>> {
    return this.http.get<RespuestaPaginada<Inmueble>>(this.base, { params: aParametros(filtros) });
  }

  obtener(id: number): Observable<Inmueble> {
    return this.http.get<Inmueble>(`${this.base}/${id}`);
  }

  crear(cuerpo: Record<string, unknown>): Observable<Inmueble> {
    return this.http.post<Inmueble>(this.base, cuerpo);
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<Inmueble> {
    return this.http.patch<Inmueble>(`${this.base}/${id}`, cuerpo);
  }

  cambiarDisponibilidad(id: number, disponibilidad: Disponibilidad): Observable<Inmueble> {
    return this.http.patch<Inmueble>(`${this.base}/${id}/disponibilidad`, { disponibilidad });
  }

  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.base}/${id}`);
  }

  contratos(id: number): Observable<Contrato[]> {
    return this.http.get<Contrato[]>(`${this.base}/${id}/contratos`);
  }

  verificarDisponibilidad(id: number, desde: string, hasta: string): Observable<Disponibilidadrango> {
    return this.http.get<Disponibilidadrango>(`${this.base}/${id}/disponibilidad`, { params: { desde, hasta } });
  }

  // ----------------------------------------------------------- Imágenes

  imagenes(id: number): Observable<ImagenInmueble[]> {
    return this.http.get<ImagenInmueble[]>(`${this.base}/${id}/imagenes`);
  }

  subirImagen(id: number, archivo: File): Observable<ImagenInmueble> {
    const cuerpo = new FormData();
    cuerpo.append('archivo', archivo);
    return this.http.post<ImagenInmueble>(`${this.base}/${id}/imagenes`, cuerpo);
  }

  marcarPrincipal(imagenId: number): Observable<ImagenInmueble> {
    return this.http.patch<ImagenInmueble>(`${API}/imagenes/${imagenId}`, { esPrincipal: true });
  }

  eliminarImagen(imagenId: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${API}/imagenes/${imagenId}`);
  }
}
