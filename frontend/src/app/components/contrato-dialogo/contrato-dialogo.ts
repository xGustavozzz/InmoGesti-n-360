import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { ContratosController } from '../../controlador/contratos.controller';
import { InmueblesService } from '../../servicios/inmuebles.service';
import { Contrato } from '../../modelos/modelos';

export interface DatosContratoDialogo {
  contrato: Contrato | null;
}

/**
 * Alta de contrato y edición de sus condiciones. Antes de guardar se consulta
 * la disponibilidad real del inmueble en el rango pedido, de modo que el
 * usuario vea el conflicto antes de enviar el formulario.
 */
@Component({
  selector: 'app-contrato-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatCheckboxModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatProgressBarModule, MatSelectModule,
  ],
  templateUrl: './contrato-dialogo.html',
  styleUrl: './contrato-dialogo.css',
})
export class ContratoDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(ContratosController);
  private readonly inmueblesServicio = inject(InmueblesService);
  private readonly referencia = inject<MatDialogRef<ContratoDialogo, boolean>>(MatDialogRef);
  private readonly datos = inject<DatosContratoDialogo>(MAT_DIALOG_DATA);

  readonly inmuebles = this.controlador.inmueblesAlquilables;
  readonly arrendatarios = this.controlador.arrendatarios;

  readonly editando = this.datos.contrato !== null;
  readonly guardando = signal(false);
  readonly verificando = signal(false);
  readonly disponibilidad = signal<{ disponible: boolean; motivos: string[] } | null>(null);

  // `nonNullable` evita que los controles de texto se tipen como string | null.
  readonly formulario = this.formularios.nonNullable.group({
    inmuebleId: [null as number | null, Validators.required],
    arrendatarioId: [null as number | null, Validators.required],
    fechaInicio: ['', Validators.required],
    fechaFin: ['', Validators.required],
    canonMensual: [null as number | null, [Validators.required, Validators.min(1)]],
    valorGarantia: [null as number | null, [Validators.min(0)]],
    diaVencimiento: [5, [Validators.required, Validators.min(1), Validators.max(28)]],
    condiciones: [''],
    observaciones: [''],
    activarAhora: [false],
  });

  /** Número de cuotas que generará el backend con las fechas elegidas. */
  readonly cuotasPrevistas = computed(() => {
    const { fechaInicio, fechaFin } = this.formulario.getRawValue();
    if (!fechaInicio || !fechaFin || fechaInicio >= fechaFin) return 0;

    const [anioIni, mesIni] = fechaInicio.split('-').map(Number);
    const [anioFin, mesFin] = fechaFin.split('-').map(Number);
    return (anioFin - anioIni) * 12 + (mesFin - mesIni) + 1;
  });

  constructor() {
    const contrato = this.datos.contrato;
    if (contrato) {
      this.formulario.patchValue({
        inmuebleId: contrato.inmueble.id,
        arrendatarioId: contrato.arrendatario.id,
        fechaInicio: contrato.fechaInicio,
        fechaFin: contrato.fechaFin,
        canonMensual: contrato.canonMensual,
        valorGarantia: contrato.valorGarantia,
        diaVencimiento: contrato.diaVencimiento,
        condiciones: contrato.condiciones ?? '',
        observaciones: contrato.observaciones ?? '',
      });
      // En edición solo se tocan las condiciones y la extensión de la vigencia.
      this.formulario.controls.inmuebleId.disable();
      this.formulario.controls.arrendatarioId.disable();
      this.formulario.controls.fechaInicio.disable();
      this.formulario.controls.canonMensual.disable();
      this.formulario.controls.valorGarantia.disable();
    }
  }

  /** Al elegir un inmueble se propone su canon publicado como canon pactado. */
  alElegirInmueble(id: number): void {
    const inmueble = this.inmuebles().find((i) => i.id === id);
    if (inmueble?.precioAlquiler && !this.formulario.controls.canonMensual.value) {
      this.formulario.patchValue({ canonMensual: inmueble.precioAlquiler });
    }
    this.disponibilidad.set(null);
  }

  verificar(): void {
    const { inmuebleId, fechaInicio, fechaFin } = this.formulario.getRawValue();
    if (!inmuebleId || !fechaInicio || !fechaFin) return;

    this.verificando.set(true);
    this.inmueblesServicio.verificarDisponibilidad(inmuebleId, fechaInicio, fechaFin).subscribe({
      next: (resultado) => {
        this.verificando.set(false);
        this.disponibilidad.set({ disponible: resultado.disponible, motivos: resultado.motivos });
      },
      error: () => this.verificando.set(false),
    });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    if (valores.fechaInicio >= valores.fechaFin) {
      this.formulario.controls.fechaFin.setErrors({ posterior: true });
      return;
    }

    this.guardando.set(true);

    if (this.editando) {
      const cuerpo: Record<string, unknown> = {
        fechaFin: valores.fechaFin,
        diaVencimiento: valores.diaVencimiento,
      };
      if (valores.condiciones) cuerpo['condiciones'] = valores.condiciones;
      if (valores.observaciones) cuerpo['observaciones'] = valores.observaciones;

      this.controlador.actualizar(this.datos.contrato!.id, cuerpo).subscribe({
        next: () => this.cerrarConExito(),
        error: () => this.guardando.set(false),
      });
      return;
    }

    const cuerpo: Record<string, unknown> = {
      inmuebleId: valores.inmuebleId,
      arrendatarioId: valores.arrendatarioId,
      fechaInicio: valores.fechaInicio,
      fechaFin: valores.fechaFin,
      canonMensual: Number(valores.canonMensual),
      diaVencimiento: valores.diaVencimiento,
      activarAhora: valores.activarAhora,
    };
    if (valores.valorGarantia !== null) cuerpo['valorGarantia'] = Number(valores.valorGarantia);
    if (valores.condiciones) cuerpo['condiciones'] = valores.condiciones;
    if (valores.observaciones) cuerpo['observaciones'] = valores.observaciones;

    this.controlador.crear(cuerpo).subscribe({
      next: () => this.cerrarConExito(),
      error: () => this.guardando.set(false),
    });
  }

  private cerrarConExito(): void {
    this.guardando.set(false);
    this.referencia.close(true);
  }

  cerrar(): void {
    this.referencia.close(false);
  }
}
