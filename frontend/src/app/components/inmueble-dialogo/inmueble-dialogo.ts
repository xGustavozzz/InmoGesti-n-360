import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { InmueblesController } from '../../controlador/inmuebles.controller';
import { Inmueble } from '../../modelos/modelos';
import {
  ACONDICIONAMIENTOS, DISPONIBILIDADES, MODALIDADES, Modalidad,
  TIPOS_INMUEBLE, TipoInmueble, esLocal, esVilla, esVivienda,
} from '../../modelos/tipos';

export interface DatosInmuebleDialogo {
  inmueble: Inmueble | null;
}

/**
 * Alta y edición de inmuebles. Las validaciones condicionales se reconfiguran
 * cada vez que cambia el tipo o la modalidad, igual que las exige el backend:
 * una villa pide cocinas y parcela, un local pide accesos y acondicionamiento,
 * y el precio obligatorio depende de la modalidad publicada.
 */
@Component({
  selector: 'app-inmueble-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressBarModule, MatSelectModule,
  ],
  templateUrl: './inmueble-dialogo.html',
  styleUrl: './inmueble-dialogo.css',
})
export class InmuebleDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(InmueblesController);
  private readonly referencia = inject<MatDialogRef<InmuebleDialogo, boolean>>(MatDialogRef);
  private readonly datos = inject<DatosInmuebleDialogo>(MAT_DIALOG_DATA);

  readonly propietarios = this.controlador.propietarios;
  readonly oficinas = this.controlador.oficinas;

  readonly tipos = TIPOS_INMUEBLE;
  readonly modalidades = MODALIDADES;
  readonly disponibilidades = DISPONIBILIDADES;
  readonly acondicionamientos = ACONDICIONAMIENTOS;

  readonly editando = this.datos.inmueble !== null;
  readonly guardando = signal(false);

  readonly formulario = this.formularios.group({
    referencia: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
    tipo: ['Casa' as TipoInmueble, Validators.required],
    superficieM2: [null as number | null, [Validators.required, Validators.min(1)]],
    direccion: ['', [Validators.required, Validators.maxLength(160)]],
    ciudad: ['', [Validators.required, Validators.maxLength(80)]],
    canton: ['', [Validators.required, Validators.maxLength(80)]],
    zona: ['', [Validators.required, Validators.maxLength(80)]],
    descripcion: [''],
    modalidad: ['Alquiler' as Modalidad, Validators.required],
    disponibilidad: ['Disponible'],
    precioVenta: [null as number | null],
    precioAlquiler: [null as number | null],
    propietarioId: [null as number | null, Validators.required],
    oficinaResponsableId: [null as number | null, Validators.required],
    oficinaLlavesId: [null as number | null],
    habitaciones: [null as number | null],
    banos: [null as number | null],
    cocinas: [null as number | null],
    parcelaM2: [null as number | null],
    urbanizacion: [''],
    equipamiento: [''],
    numeroAccesos: [null as number | null],
    acondicionamiento: [null as string | null],
  });

  /** Señal con el tipo elegido, para mostrar u ocultar bloques del formulario. */
  readonly tipoElegido = signal<TipoInmueble>('Casa');
  readonly modalidadElegida = signal<Modalidad>('Alquiler');

  readonly pideVivienda = computed(() => esVivienda(this.tipoElegido()));
  readonly pideVilla = computed(() => esVilla(this.tipoElegido()));
  readonly pideLocal = computed(() => esLocal(this.tipoElegido()));
  readonly pideVenta = computed(() => this.modalidadElegida() !== 'Alquiler');
  readonly pideAlquiler = computed(() => this.modalidadElegida() !== 'Venta');

  constructor() {
    const inmueble = this.datos.inmueble;
    if (inmueble) {
      this.formulario.patchValue({
        referencia: inmueble.referencia,
        tipo: inmueble.tipo,
        superficieM2: inmueble.superficieM2,
        direccion: inmueble.direccion,
        ciudad: inmueble.ciudad,
        canton: inmueble.canton,
        zona: inmueble.zona,
        descripcion: inmueble.descripcion ?? '',
        modalidad: inmueble.modalidad,
        disponibilidad: inmueble.disponibilidad,
        precioVenta: inmueble.precioVenta,
        precioAlquiler: inmueble.precioAlquiler,
        propietarioId: inmueble.propietario.id,
        oficinaResponsableId: inmueble.oficinaResponsable.id,
        oficinaLlavesId: inmueble.oficinaLlaves?.id ?? null,
        habitaciones: inmueble.habitaciones,
        banos: inmueble.banos,
        cocinas: inmueble.cocinas,
        parcelaM2: inmueble.parcelaM2,
        urbanizacion: inmueble.urbanizacion ?? '',
        equipamiento: inmueble.equipamiento?.join(', ') ?? '',
        numeroAccesos: inmueble.numeroAccesos,
        acondicionamiento: inmueble.acondicionamiento,
      });
      this.tipoElegido.set(inmueble.tipo);
      this.modalidadElegida.set(inmueble.modalidad);
    }

    this.aplicarReglas();
    this.formulario.controls.tipo.valueChanges.subscribe((tipo) => {
      if (tipo) this.tipoElegido.set(tipo);
      this.aplicarReglas();
    });
    this.formulario.controls.modalidad.valueChanges.subscribe((modalidad) => {
      if (modalidad) this.modalidadElegida.set(modalidad);
      this.aplicarReglas();
    });
  }

  /** Reconfigura qué campos son obligatorios según tipo y modalidad. */
  private aplicarReglas(): void {
    const c = this.formulario.controls;
    const exigir = (control: typeof c.habitaciones, obligatorio: boolean, minimo = 0) => {
      control.setValidators(obligatorio ? [Validators.required, Validators.min(minimo)] : []);
      control.updateValueAndValidity({ emitEvent: false });
    };

    exigir(c.habitaciones, this.pideVivienda());
    exigir(c.banos, this.pideVivienda());
    exigir(c.cocinas, this.pideVilla(), 1);
    exigir(c.parcelaM2, this.pideVilla(), 1);
    exigir(c.numeroAccesos, this.pideLocal(), 1);
    exigir(c.precioVenta, this.pideVenta(), 1);
    exigir(c.precioAlquiler, this.pideAlquiler(), 1);

    c.urbanizacion.setValidators(this.pideVilla() ? [Validators.required] : []);
    c.urbanizacion.updateValueAndValidity({ emitEvent: false });
    c.acondicionamiento.setValidators(this.pideLocal() ? [Validators.required] : []);
    c.acondicionamiento.updateValueAndValidity({ emitEvent: false });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const cuerpo: Record<string, unknown> = {
      referencia: valores.referencia,
      tipo: valores.tipo,
      superficieM2: Number(valores.superficieM2),
      direccion: valores.direccion,
      ciudad: valores.ciudad,
      canton: valores.canton,
      zona: valores.zona,
      modalidad: valores.modalidad,
      disponibilidad: valores.disponibilidad,
      propietarioId: valores.propietarioId,
      oficinaResponsableId: valores.oficinaResponsableId,
    };

    if (valores.descripcion) cuerpo['descripcion'] = valores.descripcion;
    if (valores.oficinaLlavesId) cuerpo['oficinaLlavesId'] = valores.oficinaLlavesId;
    if (this.pideVenta()) cuerpo['precioVenta'] = Number(valores.precioVenta);
    if (this.pideAlquiler()) cuerpo['precioAlquiler'] = Number(valores.precioAlquiler);

    if (this.pideVivienda()) {
      cuerpo['habitaciones'] = Number(valores.habitaciones);
      cuerpo['banos'] = Number(valores.banos);
    }
    if (this.pideVilla()) {
      cuerpo['cocinas'] = Number(valores.cocinas);
      cuerpo['parcelaM2'] = Number(valores.parcelaM2);
      cuerpo['urbanizacion'] = valores.urbanizacion;
      const equipamiento = (valores.equipamiento ?? '')
        .split(',')
        .map((parte) => parte.trim())
        .filter(Boolean);
      if (equipamiento.length > 0) cuerpo['equipamiento'] = equipamiento;
    }
    if (this.pideLocal()) {
      cuerpo['numeroAccesos'] = Number(valores.numeroAccesos);
      cuerpo['acondicionamiento'] = valores.acondicionamiento;
    }

    this.guardando.set(true);
    this.controlador.guardar(this.datos.inmueble?.id ?? null, cuerpo).subscribe({
      next: () => {
        this.guardando.set(false);
        this.referencia.close(true);
      },
      error: () => this.guardando.set(false),
    });
  }

  cerrar(): void {
    this.referencia.close(false);
  }
}
