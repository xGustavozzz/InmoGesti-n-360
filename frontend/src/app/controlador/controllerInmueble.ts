import { Injectable, inject } from '@angular/core';
import { Inmueble } from '../entidades/inmueble';
import { FiltrosInmueble, InmuebleService } from '../servicios/inmueble.service';

@Injectable({ providedIn: 'root' })
export class ControllerInmueble {
  private readonly servicio = inject(InmuebleService);

  readonly inmuebles$ = this.servicio.inmuebles$;

  getInmuebles(): Inmueble[] { return this.servicio.getInmuebles(); }
  getInmueble(id: string): Inmueble | undefined { return this.servicio.getInmueble(id); }
  addInmueble(datos: Inmueble): void { this.servicio.addInmueble(datos); }
  updateInmueble(datos: Inmueble): void { this.servicio.updateInmueble(datos); }
  deleteInmueble(id: string): void { this.servicio.deleteInmueble(id); }
  filtrar(f: FiltrosInmueble): Inmueble[] { return this.servicio.filtrar(f); }
  indicadores() { return this.servicio.indicadores(); }
  porCiudad() { return this.servicio.porCiudad(); }
  porTipo() { return this.servicio.porTipo(); }
  ciudadesDisponibles(): string[] { return this.servicio.ciudadesDisponibles(); }
}
