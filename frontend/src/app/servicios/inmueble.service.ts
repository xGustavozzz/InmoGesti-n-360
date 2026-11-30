import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Inmueble } from '../entidades/inmueble';
import { Disponibilidad, Modalidad, TipoInmueble } from '../entidades/tipos';
import { cargar, guardar } from './almacenamiento.util';
import { INMUEBLES_SEMILLA } from './seed.data';

export interface FiltrosInmueble {
  texto?: string;
  ciudad?: string;
  canton?: string;
  zona?: string;
  tipo?: TipoInmueble | '';
  modalidad?: Modalidad | '';
  disponibilidad?: Disponibilidad | '';
  precioMin?: number | null;
  precioMax?: number | null;
  superficieMin?: number | null;
}

const CLAVE = 'inmuebles';

@Injectable({ providedIn: 'root' })
export class InmuebleService {
  private readonly subject = new BehaviorSubject<Inmueble[]>(this.rehidratar(cargar(CLAVE, INMUEBLES_SEMILLA)));
  readonly inmuebles$ = this.subject.asObservable();

  getInmuebles(): Inmueble[] {
    return [...this.subject.value];
  }

  getInmueble(id: string): Inmueble | undefined {
    return this.subject.value.find((i) => i.id === id);
  }

  addInmueble(datos: Inmueble): void {
    this.validar(datos, false);
    this.persistir([...this.subject.value, datos]);
  }

  updateInmueble(datos: Inmueble): void {
    if (!this.subject.value.some((i) => i.id === datos.id)) {
      throw new Error('No se encontró el inmueble.');
    }
    this.validar(datos, true);
    this.persistir(this.subject.value.map((i) => (i.id === datos.id ? datos : i)));
  }

  deleteInmueble(id: string): void {
    this.persistir(this.subject.value.filter((i) => i.id !== id));
  }

  tieneInmueblesDePropietario(idPropietario: string): boolean {
    return this.subject.value.some((i) => i.idPropietario === idPropietario);
  }

  tieneInmueblesEnOficina(idOficina: string): boolean {
    return this.subject.value.some(
      (i) => i.idOficinaResponsable === idOficina || i.idOficinaLlaves === idOficina
    );
  }

  /** Combina criterios sin alterar la colección original. */
  filtrar(f: FiltrosInmueble): Inmueble[] {
    const texto = (f.texto ?? '').trim().toLowerCase();
    return this.subject.value.filter((i) => {
      if (texto) {
        const haystack = `${i.id} ${i.tipo} ${i.direccion} ${i.ciudad} ${i.zona} ${i.descripcion}`.toLowerCase();
        if (!haystack.includes(texto)) return false;
      }
      if (f.ciudad && i.ciudad !== f.ciudad) return false;
      if (f.canton && i.canton !== f.canton) return false;
      if (f.zona && i.zona !== f.zona) return false;
      if (f.tipo && i.tipo !== f.tipo) return false;
      if (f.modalidad && i.modalidad !== f.modalidad) return false;
      if (f.disponibilidad && i.disponibilidad !== f.disponibilidad) return false;
      if (f.precioMin != null && i.precioReferencia() < f.precioMin) return false;
      if (f.precioMax != null && i.precioReferencia() > f.precioMax) return false;
      if (f.superficieMin != null && i.superficieM2 < f.superficieMin) return false;
      return true;
    });
  }

  indicadores() {
    const lista = this.subject.value;
    return {
      total: lista.length,
      disponibles: lista.filter((i) => i.disponibilidad === 'Disponible').length,
      enVenta: lista.filter((i) => i.ofreceVenta()).length,
      enAlquiler: lista.filter((i) => i.ofreceAlquiler()).length,
    };
  }

  porCiudad(): { etiqueta: string; total: number }[] {
    return this.agrupar(this.subject.value.map((i) => i.ciudad));
  }

  porTipo(): { etiqueta: string; total: number }[] {
    return this.agrupar(this.subject.value.map((i) => i.tipo));
  }

  ciudadesDisponibles(): string[] {
    return [...new Set(this.subject.value.map((i) => i.ciudad))].sort();
  }

  private agrupar(valores: string[]): { etiqueta: string; total: number }[] {
    const mapa = new Map<string, number>();
    for (const v of valores) mapa.set(v, (mapa.get(v) ?? 0) + 1);
    return [...mapa.entries()].map(([etiqueta, total]) => ({ etiqueta, total }));
  }

  private validar(datos: Inmueble, esEdicion: boolean): void {
    if (!esEdicion && this.subject.value.some((i) => i.id === datos.id)) {
      throw new Error('Ya existe un inmueble con esa referencia.');
    }
    if (datos.superficieM2 <= 0) {
      throw new Error('La superficie debe ser mayor a 0.');
    }
    if ((datos.precioVenta ?? 0) < 0 || (datos.precioAlquiler ?? 0) < 0) {
      throw new Error('Los precios no pueden ser negativos.');
    }
    if (datos.ofreceVenta() && !datos.precioVenta) {
      throw new Error('Debe indicar el precio de venta para esta modalidad.');
    }
    if (datos.ofreceAlquiler() && !datos.precioAlquiler) {
      throw new Error('Debe indicar el precio de alquiler para esta modalidad.');
    }
    if (!datos.ofreceVenta() && datos.precioVenta) {
      throw new Error('No se puede registrar precio de venta si la modalidad no lo incluye.');
    }
    if (!datos.ofreceAlquiler() && datos.precioAlquiler) {
      throw new Error('No se puede registrar precio de alquiler si la modalidad no lo incluye.');
    }
  }

  private persistir(lista: Inmueble[]): void {
    guardar(CLAVE, lista);
    this.subject.next(lista);
  }

  /** El localStorage devuelve objetos planos; se reconstruyen como instancias de Inmueble. */
  private rehidratar(lista: Inmueble[]): Inmueble[] {
    return lista.map((i) => new Inmueble(
      i.id, i.tipo, i.superficieM2, i.direccion, i.ciudad, i.canton, i.zona, i.descripcion,
      i.disponibilidad, i.modalidad, i.idPropietario, i.idOficinaResponsable, i.idOficinaLlaves,
      i.imagenPrincipal, i.galeria, i.caracteristicas, i.precioVenta, i.precioAlquiler
    ));
  }
}
