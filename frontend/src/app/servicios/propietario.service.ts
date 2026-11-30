import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Propietario } from '../entidades/propietario';
import { cargar, guardar } from './almacenamiento.util';
import { PROPIETARIOS_SEMILLA } from './seed.data';
import { InmuebleService } from './inmueble.service';

const CLAVE = 'propietarios';

@Injectable({ providedIn: 'root' })
export class PropietarioService {
  private readonly inmuebleService = inject(InmuebleService);

  private readonly subject = new BehaviorSubject<Propietario[]>(cargar(CLAVE, PROPIETARIOS_SEMILLA));
  readonly propietarios$ = this.subject.asObservable();

  getPropietarios(): Propietario[] {
    return [...this.subject.value];
  }

  getPropietario(id: string): Propietario | undefined {
    return this.subject.value.find((p) => p.id === id);
  }

  addPropietario(datos: Propietario): void {
    if (this.subject.value.some((p) => p.id === datos.id)) {
      throw new Error('Ya existe un propietario con ese identificador.');
    }
    this.persistir([...this.subject.value, datos]);
  }

  updatePropietario(datos: Propietario): void {
    if (!this.subject.value.some((p) => p.id === datos.id)) {
      throw new Error('No se encontró el propietario.');
    }
    this.persistir(this.subject.value.map((p) => (p.id === datos.id ? datos : p)));
  }

  deletePropietario(id: string): void {
    if (this.inmuebleService.tieneInmueblesDePropietario(id)) {
      throw new Error('No se puede eliminar: el propietario tiene inmuebles asociados.');
    }
    this.persistir(this.subject.value.filter((p) => p.id !== id));
  }

  private persistir(lista: Propietario[]): void {
    guardar(CLAVE, lista);
    this.subject.next(lista);
  }
}
