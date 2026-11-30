import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Cliente } from '../entidades/cliente';
import { cargar, guardar } from './almacenamiento.util';
import { CLIENTES_SEMILLA } from './seed.data';

const CLAVE = 'clientes';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly subject = new BehaviorSubject<Cliente[]>(cargar(CLAVE, CLIENTES_SEMILLA));
  readonly clientes$ = this.subject.asObservable();

  getClientes(): Cliente[] {
    return [...this.subject.value];
  }

  getCliente(id: string): Cliente | undefined {
    return this.subject.value.find((c) => c.id === id);
  }

  addCliente(datos: Cliente): void {
    if (this.subject.value.some((c) => c.id === datos.id)) {
      throw new Error('Ya existe un cliente con ese identificador.');
    }
    this.persistir([...this.subject.value, datos]);
  }

  updateCliente(datos: Cliente): void {
    if (!this.subject.value.some((c) => c.id === datos.id)) {
      throw new Error('No se encontró el cliente.');
    }
    this.persistir(this.subject.value.map((c) => (c.id === datos.id ? datos : c)));
  }

  deleteCliente(id: string): void {
    this.persistir(this.subject.value.filter((c) => c.id !== id));
  }

  private persistir(lista: Cliente[]): void {
    guardar(CLAVE, lista);
    this.subject.next(lista);
  }
}
