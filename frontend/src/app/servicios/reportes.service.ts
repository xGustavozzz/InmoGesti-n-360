import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { API, aParametros } from '../nucleo/api';

/**
 * Los reportes son binarios protegidos por token, así que no se pueden abrir
 * con un enlace directo: se descargan por HttpClient y se entregan al
 * navegador como un blob temporal.
 */
@Injectable({ providedIn: 'root' })
export class ReportesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API}/reportes`;

  descargar(ruta: string, filtros: Record<string, unknown> = {}): Observable<{ blob: Blob; nombre: string }> {
    return this.http
      .get(`${this.base}/${ruta}`, {
        params: aParametros(filtros),
        responseType: 'blob',
        observe: 'response',
      })
      .pipe(map((respuesta) => ({ blob: respuesta.body as Blob, nombre: this.nombreDeCabecera(respuesta, ruta) })));
  }

  /** Dispara la descarga en el navegador y libera la URL temporal. */
  guardar(blob: Blob, nombre: string): void {
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  }

  /** Abre el PDF en una pestaña nueva para revisarlo antes de imprimir. */
  abrir(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    // Se revoca con retraso: si se hace de inmediato, la pestaña aún no cargó.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  private nombreDeCabecera(respuesta: HttpResponse<Blob>, respaldo: string): string {
    const cabecera = respuesta.headers.get('Content-Disposition') ?? '';
    const coincidencia = /filename="?([^";]+)"?/.exec(cabecera);
    return coincidencia?.[1] ?? respaldo.replace('/', '-');
  }
}
