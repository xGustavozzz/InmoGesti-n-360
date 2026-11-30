import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Oficina } from '../entidades/oficina';
import { cargar, guardar } from './almacenamiento.util';
import { OFICINAS_SEMILLA } from './seed.data';
import { InmuebleService } from './inmueble.service';

const CLAVE = 'oficinas';

@Injectable({ providedIn: 'root' })
export class OficinaService {
  private readonly inmuebleService = inject(InmuebleService);

  private readonly subject = new BehaviorSubject<Oficina[]>(cargar(CLAVE, OFICINAS_SEMILLA));
  readonly oficinas$ = this.subject.asObservable();

  getOficinas(): Oficina[] {
    return [...this.subject.value];
  }

  getOficina(id: string): Oficina | undefined {
    return this.subject.value.find((o) => o.id === id);
  }

  addOficina(datos: Oficina): void {
    if (this.subject.value.some((o) => o.id === datos.id)) {
      throw new Error('Ya existe una oficina con ese identificador.');
    }
    this.persistir([...this.subject.value, datos]);
  }

  updateOficina(datos: Oficina): void {
    if (!this.subject.value.some((o) => o.id === datos.id)) {
      throw new Error('No se encontró la oficina.');
    }
    this.persistir(this.subject.value.map((o) => (o.id === datos.id ? datos : o)));
  }

  deleteOficina(id: string): void {
    if (this.inmuebleService.tieneInmueblesEnOficina(id)) {
      throw new Error('No se puede eliminar: la oficina tiene inmuebles asociados (como responsable o custodia de llaves).');
    }
    this.persistir(this.subject.value.filter((o) => o.id !== id));
  }

  private persistir(lista: Oficina[]): void {
    guardar(CLAVE, lista);
    this.subject.next(lista);
  }
}
