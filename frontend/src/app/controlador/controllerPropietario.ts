import { Injectable, inject } from '@angular/core';
import { Propietario } from '../entidades/propietario';
import { PropietarioService } from '../servicios/propietario.service';

@Injectable({ providedIn: 'root' })
export class ControllerPropietario {
  private readonly servicio = inject(PropietarioService);

  readonly propietarios$ = this.servicio.propietarios$;

  getPropietarios(): Propietario[] { return this.servicio.getPropietarios(); }
  getPropietario(id: string): Propietario | undefined { return this.servicio.getPropietario(id); }
  addPropietario(datos: Propietario): void { this.servicio.addPropietario(datos); }
  updatePropietario(datos: Propietario): void { this.servicio.updatePropietario(datos); }
  deletePropietario(id: string): void { this.servicio.deletePropietario(id); }
}
