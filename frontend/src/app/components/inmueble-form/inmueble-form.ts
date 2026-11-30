import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Caracteristicas } from '../../entidades/caracteristicas';
import { Inmueble } from '../../entidades/inmueble';
import { Oficina } from '../../entidades/oficina';
import { Propietario } from '../../entidades/propietario';
import {
  Acondicionamiento, ACONDICIONAMIENTOS, Disponibilidad, DISPONIBILIDADES,
  Modalidad, MODALIDADES, TipoInmueble, TIPOS_INMUEBLE
} from '../../entidades/tipos';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerOficina } from '../../controlador/controllerOficina';
import { ControllerPropietario } from '../../controlador/controllerPropietario';

interface FormularioInmueble {
  id: string; tipo: TipoInmueble; superficieM2: number;
  direccion: string; ciudad: string; canton: string; zona: string; descripcion: string;
  disponibilidad: Disponibilidad; modalidad: Modalidad;
  precioVenta: number | null; precioAlquiler: number | null;
  idPropietario: string; idOficinaResponsable: string; idOficinaLlaves: string;
  imagenPrincipal: string; galeriaTexto: string;
  habitaciones: number; banos: number; cocinas: number;
  parcelaM2: number; urbanizacion: string; equipamientoTexto: string;
  numeroAccesos: number; acondicionamiento: Acondicionamiento;
}

@Component({
  selector: 'app-inmueble-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './inmueble-form.html',
  styleUrl: './inmueble-form.css'
})
export class InmuebleForm implements OnChanges {
  @Input() isOpen = false;
  @Input() seleccionado: Inmueble | null = null;
  @Output() close = new EventEmitter<void>();

  readonly tipos = TIPOS_INMUEBLE;
  readonly modalidades = MODALIDADES;
  readonly disponibilidades = DISPONIBILIDADES;
  readonly acondicionamientos = ACONDICIONAMIENTOS;

  propietarios: Propietario[] = [];
  oficinas: Oficina[] = [];
  oc = this.nuevo();
  error = '';

  constructor(
    private readonly controlador: ControllerInmueble,
    private readonly controladorPropietario: ControllerPropietario,
    private readonly controladorOficina: ControllerOficina
  ) {}

  private nuevo(): FormularioInmueble {
    return {
      id: '', tipo: 'Casa', superficieM2: 0,
      direccion: '', ciudad: '', canton: '', zona: '', descripcion: '',
      disponibilidad: 'Disponible', modalidad: 'Venta',
      precioVenta: null, precioAlquiler: null,
      idPropietario: '', idOficinaResponsable: '', idOficinaLlaves: '',
      imagenPrincipal: '', galeriaTexto: '',
      habitaciones: 1, banos: 1, cocinas: 1,
      parcelaM2: 0, urbanizacion: '', equipamientoTexto: '',
      numeroAccesos: 1, acondicionamiento: 'Acondicionado',
    };
  }

  ngOnChanges(): void {
    this.propietarios = this.controladorPropietario.getPropietarios();
    this.oficinas = this.controladorOficina.getOficinas();
    const s = this.seleccionado;
    if (s) {
      const car = s.caracteristicas;
      this.oc = {
        id: s.id, tipo: s.tipo, superficieM2: s.superficieM2,
        direccion: s.direccion, ciudad: s.ciudad, canton: s.canton, zona: s.zona, descripcion: s.descripcion,
        disponibilidad: s.disponibilidad, modalidad: s.modalidad,
        precioVenta: s.precioVenta, precioAlquiler: s.precioAlquiler,
        idPropietario: s.idPropietario, idOficinaResponsable: s.idOficinaResponsable, idOficinaLlaves: s.idOficinaLlaves ?? '',
        imagenPrincipal: s.imagenPrincipal, galeriaTexto: s.galeria.join('\n'),
        habitaciones: car.categoria !== 'local' ? car.habitaciones : 1,
        banos: car.categoria !== 'local' ? car.banos : 1,
        cocinas: car.categoria === 'villa' ? car.cocinas : 1,
        parcelaM2: car.categoria === 'villa' ? car.parcelaM2 : 0,
        urbanizacion: car.categoria === 'villa' ? car.urbanizacion : '',
        equipamientoTexto: car.categoria === 'villa' ? car.equipamiento.join(', ') : '',
        numeroAccesos: car.categoria === 'local' ? car.numeroAccesos : 1,
        acondicionamiento: car.categoria === 'local' ? car.acondicionamiento : 'Acondicionado',
      };
    } else {
      this.oc = this.nuevo();
    }
    this.error = '';
  }

  onSubmit(): void {
    this.error = '';
    this.oc.id = this.oc.id.trim().toUpperCase();
    this.oc.direccion = this.oc.direccion.trim();
    this.oc.ciudad = this.oc.ciudad.trim();
    this.oc.canton = this.oc.canton.trim();
    this.oc.zona = this.oc.zona.trim();

    if (!this.oc.id || !this.oc.direccion || !this.oc.ciudad || !this.oc.canton || !this.oc.zona ||
        !this.oc.idPropietario || !this.oc.idOficinaResponsable) {
      this.error = 'Complete todos los campos obligatorios.'; return;
    }
    if (this.oc.superficieM2 <= 0) {
      this.error = 'La superficie debe ser mayor a 0.'; return;
    }

    const galeria = this.oc.galeriaTexto.split('\n').map((s) => s.trim()).filter(Boolean);
    const imagenPrincipal = this.oc.imagenPrincipal.trim() || galeria[0] || '';
    if (galeria.length === 0 && imagenPrincipal) galeria.push(imagenPrincipal);

    let caracteristicas: Caracteristicas;
    if (this.oc.tipo === 'Villa') {
      caracteristicas = {
        categoria: 'villa', habitaciones: this.oc.habitaciones, banos: this.oc.banos, cocinas: this.oc.cocinas,
        parcelaM2: this.oc.parcelaM2, urbanizacion: this.oc.urbanizacion.trim(),
        equipamiento: this.oc.equipamientoTexto.split(',').map((s) => s.trim()).filter(Boolean),
      };
    } else if (this.oc.tipo === 'Local') {
      caracteristicas = { categoria: 'local', numeroAccesos: this.oc.numeroAccesos, acondicionamiento: this.oc.acondicionamiento };
    } else {
      caracteristicas = { categoria: 'residencial', habitaciones: this.oc.habitaciones, banos: this.oc.banos };
    }

    const nuevoInmueble = new Inmueble(
      this.oc.id, this.oc.tipo, this.oc.superficieM2, this.oc.direccion, this.oc.ciudad, this.oc.canton, this.oc.zona,
      this.oc.descripcion, this.oc.disponibilidad, this.oc.modalidad,
      this.oc.idPropietario, this.oc.idOficinaResponsable, this.oc.idOficinaLlaves || null,
      imagenPrincipal, galeria,
      caracteristicas,
      this.oc.modalidad !== 'Alquiler' ? this.oc.precioVenta : null,
      this.oc.modalidad !== 'Venta' ? this.oc.precioAlquiler : null
    );

    try {
      if (this.seleccionado) this.controlador.updateInmueble(nuevoInmueble);
      else this.controlador.addInmueble(nuevoInmueble);
      this.close.emit();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo guardar el inmueble.';
    }
  }
}
