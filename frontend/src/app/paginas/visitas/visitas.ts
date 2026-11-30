import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Visita } from '../../entidades/visita';
import { ControllerCliente } from '../../controlador/controllerCliente';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerVisita } from '../../controlador/controllerVisita';
import { VisitaForm } from '../../components/visita-form/visita-form';

@Component({
  selector: 'app-visitas',
  standalone: true,
  imports: [AsyncPipe, FormsModule, VisitaForm],
  templateUrl: './visitas.html',
  styleUrl: './visitas.css'
})
export class Visitas {
  readonly visitas$;

  filtroInmueble = '';
  filtroCliente = '';

  seleccionada: Visita | null = null;
  isOpen = false;

  constructor(
    private readonly controlador: ControllerVisita,
    private readonly inmueblesCtrl: ControllerInmueble,
    private readonly clientesCtrl: ControllerCliente
  ) {
    this.visitas$ = this.controlador.visitas$;
  }

  inmuebles() { return this.inmueblesCtrl.getInmuebles(); }
  clientes() { return this.clientesCtrl.getClientes(); }

  nombreInmueble(id: string): string {
    const i = this.inmueblesCtrl.getInmueble(id);
    return i ? `${i.id} · ${i.tipo} en ${i.zona}` : id;
  }

  nombreCliente(id: string): string {
    const c = this.clientesCtrl.getCliente(id);
    return c ? `${c.nombres} ${c.apellidos}` : id;
  }

  filtradas(lista: Visita[]): Visita[] {
    return lista.filter((v) =>
      (!this.filtroInmueble || v.idInmueble === this.filtroInmueble) &&
      (!this.filtroCliente || v.idCliente === this.filtroCliente)
    );
  }

  limpiarFiltros(): void {
    this.filtroInmueble = '';
    this.filtroCliente = '';
  }

  agregar(): void { this.seleccionada = null; this.isOpen = true; }
  editar(v: Visita): void { this.seleccionada = v; this.isOpen = true; }

  cancelar(v: Visita): void {
    if (!confirm(`¿Cancelar la visita del ${v.fecha} ${v.hora}?`)) return;
    try { this.controlador.cancelarVisita(v.id); } catch (e) { alert(e instanceof Error ? e.message : 'No se pudo cancelar.'); }
  }

  eliminar(v: Visita): void {
    if (!confirm('¿Eliminar definitivamente esta visita? Esta acción no se puede deshacer.')) return;
    this.controlador.deleteVisita(v.id);
  }

  cerrar(): void { this.isOpen = false; this.seleccionada = null; }
}
