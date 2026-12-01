import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { PagosController } from '../../controlador/pagos.controller';
import { Garantia } from '../../modelos/modelos';

export interface DatosGarantiaDialogo {
  garantia: Garantia;
}

/**
 * Descuentos y devoluciones sobre una garantía. La suma de movimientos no
 * puede exceder el saldo en custodia; el servidor lo vuelve a comprobar.
 */
@Component({
  selector: 'app-garantia-dialogo',
  standalone: true,
  imports: [
    CurrencyPipe, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressBarModule, MatSelectModule, MatTableModule,
  ],
  templateUrl: './garantia-dialogo.html',
  styleUrl: './garantia-dialogo.css',
})
export class GarantiaDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(PagosController);
  private readonly referencia = inject<MatDialogRef<GarantiaDialogo, boolean>>(MatDialogRef);
  readonly datos = inject<DatosGarantiaDialogo>(MAT_DIALOG_DATA);

  readonly guardando = signal(false);
  readonly saldo = this.datos.garantia.saldoPorDevolver;
  readonly columnas = ['tipo', 'fecha', 'valor', 'motivo'];

  readonly formulario = this.formularios.group({
    tipo: ['Devolución', Validators.required],
    valor: [this.saldo, [Validators.required, Validators.min(0.01), Validators.max(this.saldo)]],
    fecha: [new Date().toISOString().slice(0, 10)],
    motivo: [''],
  });

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const cuerpo: Record<string, unknown> = {
      tipo: valores.tipo,
      valor: Number(valores.valor),
    };
    if (valores.fecha) cuerpo['fecha'] = valores.fecha;
    if (valores.motivo) cuerpo['motivo'] = valores.motivo;

    this.guardando.set(true);
    this.controlador.registrarMovimiento(this.datos.garantia.id, cuerpo).subscribe({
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
