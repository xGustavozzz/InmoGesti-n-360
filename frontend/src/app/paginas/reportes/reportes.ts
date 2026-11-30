import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Inmueble } from '../../entidades/inmueble';
import { Disponibilidad, DISPONIBILIDADES, TipoInmueble, TIPOS_INMUEBLE } from '../../entidades/tipos';
import { ControllerCliente } from '../../controlador/controllerCliente';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerOficina } from '../../controlador/controllerOficina';
import { ControllerPropietario } from '../../controlador/controllerPropietario';
import { ControllerVisita } from '../../controlador/controllerVisita';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css'
})
export class Reportes {
  readonly tipos = TIPOS_INMUEBLE;
  readonly disponibilidades = DISPONIBILIDADES;

  idSeleccionado = '';
  filtroCiudad = '';
  filtroTipo: TipoInmueble | '' = '';
  filtroDisponibilidad: Disponibilidad | '' = '';

  constructor(
    private readonly inmueblesCtrl: ControllerInmueble,
    private readonly propietariosCtrl: ControllerPropietario,
    private readonly oficinasCtrl: ControllerOficina,
    private readonly visitasCtrl: ControllerVisita,
    private readonly clientesCtrl: ControllerCliente
  ) {}

  inmuebles(): Inmueble[] { return this.inmueblesCtrl.getInmuebles(); }
  ciudades(): string[] { return this.inmueblesCtrl.ciudadesDisponibles(); }

  inmuebleFicha(): Inmueble | undefined {
    return this.idSeleccionado ? this.inmueblesCtrl.getInmueble(this.idSeleccionado) : undefined;
  }

  propietario(i: Inmueble) { return this.propietariosCtrl.getPropietario(i.idPropietario); }
  oficinaResponsable(i: Inmueble) { return this.oficinasCtrl.getOficina(i.idOficinaResponsable); }
  oficinaLlaves(i: Inmueble) { return i.idOficinaLlaves ? this.oficinasCtrl.getOficina(i.idOficinaLlaves) : undefined; }
  visitasDe(i: Inmueble) { return this.visitasCtrl.porInmueble(i.id); }

  nombreCliente(id: string): string {
    const c = this.clientesCtrl.getCliente(id);
    return c ? `${c.nombres} ${c.apellidos}` : id;
  }

  resumenFiltrado(): Inmueble[] {
    return this.inmueblesCtrl.filtrar({
      ciudad: this.filtroCiudad, tipo: this.filtroTipo, disponibilidad: this.filtroDisponibilidad,
    });
  }

  limpiarFiltrosResumen(): void {
    this.filtroCiudad = '';
    this.filtroTipo = '';
    this.filtroDisponibilidad = '';
  }

  imprimirFicha(): void {
    this.imprimirCon('imprimir-ficha');
  }

  imprimirResumen(): void {
    this.imprimirCon('imprimir-resumen');
  }

  private imprimirCon(clase: string): void {
    document.body.classList.add(clase);
    const limpiar = () => {
      document.body.classList.remove(clase);
      window.removeEventListener('afterprint', limpiar);
    };
    window.addEventListener('afterprint', limpiar);
    window.print();
  }
}
