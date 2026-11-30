import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Oficina } from '../../entidades/oficina';
import { ControllerOficina } from '../../controlador/controllerOficina';

@Component({
  selector: 'app-oficina-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './oficina-form.html',
  styleUrl: './oficina-form.css'
})
export class OficinaForm implements OnChanges {
  @Input() isOpen = false;
  @Input() seleccionado: Oficina | null = null;
  @Output() close = new EventEmitter<void>();

  oc = this.nuevo();
  error = '';

  constructor(private readonly controlador: ControllerOficina) {}

  private nuevo(): Oficina {
    return new Oficina('', '', '', '', '', '');
  }

  ngOnChanges(): void {
    this.oc = this.seleccionado
      ? new Oficina(this.seleccionado.id, this.seleccionado.nombre, this.seleccionado.canton, this.seleccionado.ciudad, this.seleccionado.direccion, this.seleccionado.telefono)
      : this.nuevo();
    this.error = '';
  }

  onSubmit(): void {
    this.error = '';
    this.oc.id = this.oc.id.trim().toUpperCase();
    this.oc.nombre = this.oc.nombre.trim();
    this.oc.ciudad = this.oc.ciudad.trim();
    this.oc.canton = this.oc.canton.trim();

    if (!this.oc.id || !this.oc.nombre || !this.oc.ciudad || !this.oc.canton) {
      this.error = 'Complete todos los campos obligatorios.'; return;
    }

    try {
      if (this.seleccionado) this.controlador.updateOficina(this.oc);
      else this.controlador.addOficina(this.oc);
      this.close.emit();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo guardar la oficina.';
    }
  }
}
