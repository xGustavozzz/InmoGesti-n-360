import { Injectable, inject, signal } from '@angular/core';

import { InmueblesService } from '../servicios/inmuebles.service';
import { OficinasService } from '../servicios/personas.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Contrato, Inmueble, Oficina } from '../modelos/modelos';
import { Disponibilidad, Modalidad, TipoInmueble } from '../modelos/tipos';

export interface FiltrosCatalogo extends Record<string, unknown> {
  buscar?: string;
  tipo?: TipoInmueble;
  modalidad?: Modalidad;
  disponibilidad?: Disponibilidad;
  ciudad?: string;
  zona?: string;
  precioMin?: number;
  precioMax?: number;
  superficieMin?: number;
  habitacionesMin?: number;
  oficinaId?: number;
}

/**
 * Orquesta la búsqueda del catálogo. La vista solo lee señales y dispara
 * acciones; el filtrado y la paginación los resuelve el servidor.
 */
@Injectable({ providedIn: 'root' })
export class CatalogoController {
  private readonly servicio = inject(InmueblesService);
  private readonly oficinasServicio = inject(OficinasService);

  readonly lista = new ListaRemota<Inmueble, FiltrosCatalogo>((parametros) => this.servicio.listar(parametros));

  readonly oficinas = signal<Oficina[]>([]);
  readonly seleccionado = signal<Inmueble | null>(null);
  readonly contratosDelInmueble = signal<Contrato[]>([]);
  readonly cargandoDetalle = signal(false);

  constructor() {
    this.lista.limite.set(9);
    this.lista.orden.set({ ordenarPor: 'referencia', direccion: 'ASC' });
  }

  iniciar(): void {
    if (this.oficinas().length === 0) {
      this.oficinasServicio.catalogo().subscribe({ next: (datos) => this.oficinas.set(datos) });
    }
    this.lista.cargar();
  }

  buscar(filtros: FiltrosCatalogo): void {
    this.lista.aplicarFiltros(filtros);
  }

  limpiar(): void {
    this.lista.limpiarFiltros();
  }

  ordenar(campo: string, direccion: 'ASC' | 'DESC'): void {
    this.lista.ordenarPor(campo, direccion);
  }

  /** Detalle del catálogo: ficha, galería e historial de contratos. */
  cargarDetalle(id: number): void {
    this.cargandoDetalle.set(true);
    this.seleccionado.set(null);
    this.contratosDelInmueble.set([]);

    this.servicio.obtener(id).subscribe({
      next: (inmueble) => {
        this.seleccionado.set(inmueble);
        this.cargandoDetalle.set(false);
      },
      error: () => this.cargandoDetalle.set(false),
    });
  }

  /** Solo el personal puede ver el historial contractual. */
  cargarContratos(id: number): void {
    this.servicio.contratos(id).subscribe({ next: (datos) => this.contratosDelInmueble.set(datos) });
  }
}
