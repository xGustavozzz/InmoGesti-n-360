import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Visita } from '../entidades/visita';
import { cargar, guardar } from './almacenamiento.util';
import { VISITAS_SEMILLA } from './seed.data';
import { InmuebleService } from './inmueble.service';
import { ClienteService } from './cliente.service';

const CLAVE = 'visitas';

export type DatosVisita = Omit<Visita, 'id'>;

@Injectable({ providedIn: 'root' })
export class VisitaService {
  private readonly inmuebleService = inject(InmuebleService);
  private readonly clienteService = inject(ClienteService);

  private readonly subject = new BehaviorSubject<Visita[]>(cargar(CLAVE, VISITAS_SEMILLA));
  readonly visitas$ = this.subject.asObservable();

  getVisitas(): Visita[] {
    return [...this.subject.value];
  }

  getVisita(id: string): Visita | undefined {
    return this.subject.value.find((v) => v.id === id);
  }

  porInmueble(idInmueble: string): Visita[] {
    return this.subject.value.filter((v) => v.idInmueble === idInmueble);
  }

  porCliente(idCliente: string): Visita[] {
    return this.subject.value.filter((v) => v.idCliente === idCliente);
  }

  porEstado(): { etiqueta: string; total: number }[] {
    const mapa = new Map<string, number>();
    for (const v of this.subject.value) mapa.set(v.estado, (mapa.get(v.estado) ?? 0) + 1);
    return [...mapa.entries()].map(([etiqueta, total]) => ({ etiqueta, total }));
  }

  addVisita(datos: DatosVisita): void {
    this.validar(datos, null);
    const maximo = Math.max(0, ...this.subject.value.map((v) => Number(v.id.replace('VIS-', '')) || 0));
    const id = `VIS-${String(maximo + 1).padStart(3, '0')}`;
    const nueva = new Visita(id, datos.idInmueble, datos.idCliente, datos.fecha, datos.hora, datos.estado, datos.comentario);
    this.persistir([...this.subject.value, nueva]);
  }

  updateVisita(datos: Visita): void {
    if (!this.subject.value.some((v) => v.id === datos.id)) {
      throw new Error('No se encontró la visita.');
    }
    this.validar(datos, datos.id);
    this.persistir(this.subject.value.map((v) => (v.id === datos.id ? datos : v)));
  }

  cancelarVisita(id: string): void {
    const visita = this.getVisita(id);
    if (!visita) throw new Error('No se encontró la visita.');
    this.updateVisita({ ...visita, estado: 'Cancelada' });
  }

  deleteVisita(id: string): void {
    this.persistir(this.subject.value.filter((v) => v.id !== id));
  }

  private validar(datos: DatosVisita, idActual: string | null): void {
    if (!this.inmuebleService.getInmueble(datos.idInmueble)) {
      throw new Error('El inmueble seleccionado no existe.');
    }
    if (!this.clienteService.getCliente(datos.idCliente)) {
      throw new Error('El cliente seleccionado no existe.');
    }
    if (!datos.fecha || !datos.hora) {
      throw new Error('Debe indicar fecha y hora de la visita.');
    }
    const choque = this.subject.value.some(
      (v) => v.id !== idActual && v.idInmueble === datos.idInmueble &&
        v.fecha === datos.fecha && v.hora === datos.hora && v.estado !== 'Cancelada'
    );
    if (choque) {
      throw new Error('Ya existe otra visita para ese inmueble en la misma fecha y hora.');
    }
  }

  private persistir(lista: Visita[]): void {
    guardar(CLAVE, lista);
    this.subject.next(lista);
  }
}
