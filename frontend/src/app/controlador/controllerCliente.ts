import { Injectable, inject } from '@angular/core';
import { Cliente } from '../entidades/cliente';
import { ClienteService } from '../servicios/cliente.service';

@Injectable({ providedIn: 'root' })
export class ControllerCliente {
  private readonly servicio = inject(ClienteService);

  readonly clientes$ = this.servicio.clientes$;

  getClientes(): Cliente[] { return this.servicio.getClientes(); }
  getCliente(id: string): Cliente | undefined { return this.servicio.getCliente(id); }
  addCliente(datos: Cliente): void { this.servicio.addCliente(datos); }
  updateCliente(datos: Cliente): void { this.servicio.updateCliente(datos); }
  deleteCliente(id: string): void { this.servicio.deleteCliente(id); }
}
