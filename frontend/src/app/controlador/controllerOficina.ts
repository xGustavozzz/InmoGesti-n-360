import { Injectable, inject } from '@angular/core';
import { Oficina } from '../entidades/oficina';
import { OficinaService } from '../servicios/oficina.service';

@Injectable({ providedIn: 'root' })
export class ControllerOficina {
  private readonly servicio = inject(OficinaService);

  readonly oficinas$ = this.servicio.oficinas$;

  getOficinas(): Oficina[] { return this.servicio.getOficinas(); }
  getOficina(id: string): Oficina | undefined { return this.servicio.getOficina(id); }
  addOficina(datos: Oficina): void { this.servicio.addOficina(datos); }
  updateOficina(datos: Oficina): void { this.servicio.updateOficina(datos); }
  deleteOficina(id: string): void { this.servicio.deleteOficina(id); }
}
