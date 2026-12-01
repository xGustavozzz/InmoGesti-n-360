import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';

export interface DatosConfirmar {
  titulo: string;
  mensaje: string;
  /** Texto del botón que ejecuta la acción. */
  confirmar?: string;
  cancelar?: string;
  /** true pinta la acción como destructiva. */
  peligrosa?: boolean;
  /** Detalles adicionales, uno por línea. */
  detalles?: string[];
}

/** Diálogo de confirmación, obligatorio antes de cualquier baja (RF-04). */
@Component({
  selector: 'app-confirmar',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="titulo-industrial">
      <mat-icon [class.peligro]="datos.peligrosa">
        {{ datos.peligrosa ? 'warning' : 'help' }}
      </mat-icon>
      {{ datos.titulo }}
    </h2>

    <mat-dialog-content>
      <p class="mensaje">{{ datos.mensaje }}</p>
      @if (datos.detalles?.length) {
        <ul class="detalles">
          @for (detalle of datos.detalles; track detalle) {
            <li>{{ detalle }}</li>
          }
        </ul>
      }
    </mat-dialog-content>

    <mat-dialog-actions class="acciones-formulario">
      <button mat-stroked-button type="button" (click)="referencia.close(false)">
        {{ datos.cancelar ?? 'Cancelar' }}
      </button>
      <button
        mat-flat-button
        type="button"
        [class.peligro]="datos.peligrosa"
        [class.acento]="!datos.peligrosa"
        (click)="referencia.close(true)">
        {{ datos.confirmar ?? 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 { display: flex; align-items: center; gap: 10px; font-size: 19px !important; }
    h2 mat-icon { color: var(--azul-plano); }
    h2 mat-icon.peligro { color: var(--coral-oscuro); }
    .mensaje { margin: 0; font-size: 14px; line-height: 1.55; max-width: 48ch; }
    .detalles {
      margin: 12px 0 0;
      padding: 10px 12px 10px 28px;
      background: var(--papel);
      border: 2px solid var(--concreto-300);
      font-size: 13px;
    }
    .detalles li { margin-bottom: 4px; }
    mat-dialog-actions { padding: 14px 24px 18px !important; }
  `],
})
export class Confirmar {
  readonly referencia = inject<MatDialogRef<Confirmar, boolean>>(MatDialogRef);
  readonly datos = inject<DatosConfirmar>(MAT_DIALOG_DATA);
}

/** Atajo para pedir confirmación desde cualquier componente. */
export function pedirConfirmacion(dialogo: MatDialog, datos: DatosConfirmar): Observable<boolean | undefined> {
  return dialogo.open(Confirmar, { data: datos, width: '460px', autoFocus: 'dialog' }).afterClosed();
}
