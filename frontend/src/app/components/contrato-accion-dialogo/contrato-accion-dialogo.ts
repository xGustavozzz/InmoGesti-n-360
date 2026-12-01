import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { ContratosController } from '../../controlador/contratos.controller';
import { Contrato } from '../../modelos/modelos';

export type AccionContrato = 'finalizar' | 'renovar';

export interface DatosAccionContrato {
  contrato: Contrato;
  accion: AccionContrato;
}

/**
 * Finalización y renovación de contratos. Son los dos cierres del ciclo de
 * vida que piden datos extra: la liquidación de la garantía en un caso y las
 * nuevas fechas en el otro.
 */
@Component({
  selector: 'app-contrato-accion-dialogo',
  standalone: true,
  imports: [
    CurrencyPipe, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatCheckboxModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatProgressBarModule,
  ],
  templateUrl: './contrato-accion-dialogo.html',
  styleUrl: './contrato-accion-dialogo.css',
})
export class ContratoAccionDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(ContratosController);
  private readonly referencia = inject<MatDialogRef<ContratoAccionDialogo, boolean>>(MatDialogRef);
  readonly datos = inject<DatosAccionContrato>(MAT_DIALOG_DATA);

  readonly guardando = signal(false);
  readonly esFinalizar = this.datos.accion === 'finalizar';
  readonly saldoGarantia = this.datos.contrato.garantia?.saldoPorDevolver ?? 0;

  readonly formularioFinalizar = this.formularios.nonNullable.group({
    fecha: [new Date().toISOString().slice(0, 10), Validators.required],
    descuentoGarantia: [null as number | null, [Validators.min(0), Validators.max(this.saldoGarantia)]],
    motivoDescuento: [''],
    devolverSaldo: [true],
    observaciones: [''],
  });

  readonly formularioRenovar = this.formularios.nonNullable.group({
    fechaInicio: ['', Validators.required],
    fechaFin: ['', Validators.required],
    canonMensual: [this.datos.contrato.canonMensual, [Validators.required, Validators.min(1)]],
    observaciones: [''],
  });

  ejecutar(): void {
    return this.esFinalizar ? this.finalizar() : this.renovar();
  }

  private finalizar(): void {
    if (this.formularioFinalizar.invalid) {
      this.formularioFinalizar.markAllAsTouched();
      return;
    }

    const valores = this.formularioFinalizar.getRawValue();
    const cuerpo: Record<string, unknown> = {
      fecha: valores.fecha,
      devolverSaldo: valores.devolverSaldo,
    };
    if (valores.descuentoGarantia) {
      cuerpo['descuentoGarantia'] = Number(valores.descuentoGarantia);
      if (valores.motivoDescuento) cuerpo['motivoDescuento'] = valores.motivoDescuento;
    }
    if (valores.observaciones) cuerpo['observaciones'] = valores.observaciones;

    this.guardando.set(true);
    this.controlador.finalizar(this.datos.contrato.id, cuerpo).subscribe({
      next: () => this.cerrarConExito(),
      error: () => this.guardando.set(false),
    });
  }

  private renovar(): void {
    if (this.formularioRenovar.invalid) {
      this.formularioRenovar.markAllAsTouched();
      return;
    }

    const valores = this.formularioRenovar.getRawValue();
    if (valores.fechaInicio >= valores.fechaFin) {
      this.formularioRenovar.controls.fechaFin.setErrors({ posterior: true });
      return;
    }
    if (valores.fechaInicio <= this.datos.contrato.fechaFin) {
      this.formularioRenovar.controls.fechaInicio.setErrors({ despues: true });
      return;
    }

    const cuerpo: Record<string, unknown> = {
      fechaInicio: valores.fechaInicio,
      fechaFin: valores.fechaFin,
      canonMensual: Number(valores.canonMensual),
    };
    if (valores.observaciones) cuerpo['observaciones'] = valores.observaciones;

    this.guardando.set(true);
    this.controlador.renovar(this.datos.contrato.id, cuerpo).subscribe({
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
