import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Cliente } from '../../entidades/cliente';
import { Inmueble } from '../../entidades/inmueble';
import { Visita } from '../../entidades/visita';
import { ESTADOS_VISITA } from '../../entidades/tipos';
import { ControllerCliente } from '../../controlador/controllerCliente';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerVisita } from '../../controlador/controllerVisita';

@Component({
  selector: 'app-visita-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './visita-form.html',
  styleUrl: './visita-form.css'
})
export class VisitaForm implements OnChanges {
  @Input() isOpen = false;
  @Input() seleccionada: Visita | null = null;
  @Output() close = new EventEmitter<void>();

  readonly estados = ESTADOS_VISITA;

  inmuebles: Inmueble[] = [];
  clientes: Cliente[] = [];
  oc = this.nuevo();
  error = '';

  constructor(
    private readonly controlador: ControllerVisita,
    private readonly controladorInmueble: ControllerInmueble,
    private readonly controladorCliente: ControllerCliente
  ) {}

  private nuevo() {
    return { idInmueble: '', idCliente: '', fecha: '', hora: '', estado: 'Programada' as Visita['estado'], comentario: '' };
  }

  ngOnChanges(): void {
    this.inmuebles = this.controladorInmueble.getInmuebles();
    this.clientes = this.controladorCliente.getClientes();
    const s = this.seleccionada;
    this.oc = s
      ? { idInmueble: s.idInmueble, idCliente: s.idCliente, fecha: s.fecha, hora: s.hora, estado: s.estado, comentario: s.comentario }
      : this.nuevo();
    this.error = '';
  }

  onSubmit(): void {
    this.error = '';
    if (!this.oc.idInmueble || !this.oc.idCliente || !this.oc.fecha || !this.oc.hora) {
      this.error = 'Complete inmueble, cliente, fecha y hora.'; return;
    }

    try {
      if (this.seleccionada) {
        this.controlador.updateVisita({ id: this.seleccionada.id, ...this.oc });
      } else {
        this.controlador.addVisita(this.oc);
      }
      this.close.emit();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo guardar la visita.';
    }
  }
}
