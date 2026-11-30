import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Propietario } from '../../entidades/propietario';
import { ControllerPropietario } from '../../controlador/controllerPropietario';

@Component({
  selector: 'app-propietario-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './propietario-form.html',
  styleUrl: './propietario-form.css'
})
export class PropietarioForm implements OnChanges {
  @Input() isOpen = false;
  @Input() seleccionado: Propietario | null = null;
  @Output() close = new EventEmitter<void>();

  oc = this.nuevo();
  error = '';

  constructor(private readonly controlador: ControllerPropietario) {}

  private nuevo(): Propietario {
    return new Propietario('', '', '', '', '', '');
  }

  ngOnChanges(): void {
    this.oc = this.seleccionado
      ? new Propietario(this.seleccionado.id, this.seleccionado.nombres, this.seleccionado.apellidos, this.seleccionado.identificacion, this.seleccionado.telefono, this.seleccionado.email)
      : this.nuevo();
    this.error = '';
  }

  onSubmit(): void {
    this.error = '';
    this.oc.id = this.oc.id.trim().toUpperCase();
    this.oc.nombres = this.oc.nombres.trim();
    this.oc.apellidos = this.oc.apellidos.trim();
    this.oc.identificacion = this.oc.identificacion.trim();

    if (!this.oc.id || !this.oc.nombres || !this.oc.apellidos || !this.oc.identificacion) {
      this.error = 'Complete todos los campos obligatorios.'; return;
    }

    try {
      if (this.seleccionado) this.controlador.updatePropietario(this.oc);
      else this.controlador.addPropietario(this.oc);
      this.close.emit();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo guardar el propietario.';
    }
  }
}
