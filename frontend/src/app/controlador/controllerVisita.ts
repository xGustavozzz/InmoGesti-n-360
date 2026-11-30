import { Injectable, inject } from '@angular/core';
import { Visita } from '../entidades/visita';
import { DatosVisita, VisitaService } from '../servicios/visita.service';

@Injectable({ providedIn: 'root' })
export class ControllerVisita {
  private readonly servicio = inject(VisitaService);

  readonly visitas$ = this.servicio.visitas$;

  getVisitas(): Visita[] { return this.servicio.getVisitas(); }
  getVisita(id: string): Visita | undefined { return this.servicio.getVisita(id); }
  porInmueble(idInmueble: string): Visita[] { return this.servicio.porInmueble(idInmueble); }
  porCliente(idCliente: string): Visita[] { return this.servicio.porCliente(idCliente); }
  porEstado() { return this.servicio.porEstado(); }
  addVisita(datos: DatosVisita): void { this.servicio.addVisita(datos); }
  updateVisita(datos: Visita): void { this.servicio.updateVisita(datos); }
  cancelarVisita(id: string): void { this.servicio.cancelarVisita(id); }
  deleteVisita(id: string): void { this.servicio.deleteVisita(id); }
}
