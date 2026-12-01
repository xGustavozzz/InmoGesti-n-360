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
import { MatTooltipModule } from '@angular/material/tooltip';

import { PagosController } from '../../controlador/pagos.controller';
import { Pago } from '../../modelos/modelos';
import { METODOS_PAGO } from '../../modelos/tipos';

export interface DatosPagoDialogo {
  pago: Pago;
}

/**
 * Registro de un abono. El valor no puede superar el saldo de la cuota, y el
 * estado resultante (Parcial o Pagado) lo decide el servidor a partir del
 * saldo, nunca el cliente.
 */
@Component({
  selector: 'app-pago-dialogo',
  standalone: true,
  imports: [
    CurrencyPipe, ReactiveFormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatProgressBarModule,
    MatSelectModule, MatTooltipModule,
  ],
  templateUrl: './pago-dialogo.html',
  styleUrl: './pago-dialogo.css',
})
export class PagoDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(PagosController);
  private readonly referencia = inject<MatDialogRef<PagoDialogo, boolean>>(MatDialogRef);
  readonly datos = inject<DatosPagoDialogo>(MAT_DIALOG_DATA);

  readonly metodos = METODOS_PAGO;
  readonly guardando = signal(false);
  readonly saldo = this.datos.pago.saldo;

  readonly formulario = this.formularios.group({
    valor: [this.saldo, [Validators.required, Validators.min(0.01), Validators.max(this.saldo)]],
    metodo: ['Transferencia', Validators.required],
    fechaPago: [new Date().toISOString().slice(0, 10)],
    comprobante: [''],
    observaciones: [''],
  });

  /** Atajo para cobrar la cuota completa. */
  cobrarTodo(): void {
    this.formulario.patchValue({ valor: this.saldo });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const cuerpo: Record<string, unknown> = {
      valor: Number(valores.valor),
      metodo: valores.metodo,
    };
    if (valores.fechaPago) cuerpo['fechaPago'] = valores.fechaPago;
    if (valores.comprobante) cuerpo['comprobante'] = valores.comprobante;
    if (valores.observaciones) cuerpo['observaciones'] = valores.observaciones;

    this.guardando.set(true);
    this.controlador.registrar(this.datos.pago.id, cuerpo).subscribe({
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
