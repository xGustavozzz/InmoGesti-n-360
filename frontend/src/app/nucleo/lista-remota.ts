import { signal } from '@angular/core';
import { Observable, finalize } from 'rxjs';

import { RespuestaPaginada } from '../modelos/modelos';

export interface Orden {
  ordenarPor?: string;
  direccion: 'ASC' | 'DESC';
}

/**
 * Estado compartido de cualquier listado paginado del servidor: filas, total,
 * página, orden y bandera de carga. Los controladores la componen en vez de
 * repetir esta lógica en cada uno.
 */
export class ListaRemota<T, F extends Record<string, unknown> = Record<string, unknown>> {
  readonly filas = signal<T[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly limite = signal(10);
  readonly cargando = signal(false);
  readonly filtros = signal<F>({} as F);
  readonly orden = signal<Orden>({ direccion: 'ASC' });

  constructor(private readonly consultar: (parametros: Record<string, unknown>) => Observable<RespuestaPaginada<T>>) {}

  /** Parámetros efectivos que se envían al backend. */
  parametros(): Record<string, unknown> {
    const { ordenarPor, direccion } = this.orden();
    return {
      ...this.filtros(),
      pagina: this.pagina(),
      limite: this.limite(),
      ...(ordenarPor ? { ordenarPor, direccion } : {}),
    };
  }

  cargar(): void {
    this.cargando.set(true);
    this.consultar(this.parametros())
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (respuesta) => {
          this.filas.set(respuesta.datos);
          this.total.set(respuesta.total);
        },
        // El interceptor ya avisó del error; aquí solo se deja la tabla vacía.
        error: () => {
          this.filas.set([]);
          this.total.set(0);
        },
      });
  }

  /** Cambiar filtros siempre vuelve a la primera página. */
  aplicarFiltros(filtros: F): void {
    this.filtros.set(filtros);
    this.pagina.set(1);
    this.cargar();
  }

  limpiarFiltros(): void {
    this.aplicarFiltros({} as F);
  }

  cambiarPagina(pagina: number, limite: number): void {
    this.pagina.set(pagina);
    this.limite.set(limite);
    this.cargar();
  }

  ordenarPor(campo: string, direccion: 'ASC' | 'DESC' | ''): void {
    this.orden.set(direccion === '' ? { direccion: 'ASC' } : { ordenarPor: campo, direccion });
    this.cargar();
  }

  /** Tras crear, editar o borrar, se recarga la página actual. */
  refrescar(): void {
    this.cargar();
  }
}
