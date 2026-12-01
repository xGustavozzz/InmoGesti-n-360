import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { VisitasController } from '../../controlador/visitas.controller';
import { Visita } from '../../modelos/modelos';
import { ESTADOS_VISITA } from '../../modelos/tipos';

export interface DatosVisitaDialogo {
  visita: Visita | null;
}

/**
 * Agendar o reprogramar una visita (RF-06). El backend rechaza dos visitas al
 * mismo inmueble en la misma fecha y hora, y también las visitas a inmuebles
 * vendidos o alquilados.
 */
@Component({
  selector: 'app-visita-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressBarModule, MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title class="titulo-industrial">
      {{ editando ? 'Reprogramar visita' : 'Agendar visita' }}
    </h2>

    @if (guardando()) { <mat-progress-bar mode="indeterminate" /> }

    <mat-dialog-content>
      <form [formGroup]="formulario" class="grilla-2" novalidate>
        <mat-form-field class="campo-completo">
          <mat-label>Inmueble</mat-label>
          <mat-select formControlName="inmuebleId" [disabled]="editando">
            @for (inmueble of inmuebles(); track inmueble.id) {
              <mat-option [value]="inmueble.id">
                {{ inmueble.referencia }} — {{ inmueble.tipo }}, {{ inmueble.zona }} ({{ inmueble.disponibilidad }})
              </mat-option>
            }
          </mat-select>
          @if (formulario.controls.inmuebleId.touched && formulario.controls.inmuebleId.invalid) {
            <mat-error>Seleccione el inmueble a visitar</mat-error>
          }
          @if (editando) { <mat-hint>El inmueble de una visita existente no se cambia</mat-hint> }
        </mat-form-field>

        <mat-form-field class="campo-completo">
          <mat-label>Cliente interesado</mat-label>
          <mat-select formControlName="clienteId">
            @for (cliente of clientes(); track cliente.id) {
              <mat-option [value]="cliente.id">
                {{ cliente.apellidos }} {{ cliente.nombres }} — {{ cliente.identificacion }}
              </mat-option>
            }
          </mat-select>
          @if (formulario.controls.clienteId.touched && formulario.controls.clienteId.invalid) {
            <mat-error>Seleccione el cliente</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Fecha</mat-label>
          <input matInput type="date" formControlName="fecha" />
          @if (formulario.controls.fecha.touched && formulario.controls.fecha.invalid) {
            <mat-error>Indique la fecha de la visita</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Hora</mat-label>
          <input matInput type="time" formControlName="hora" />
          @if (formulario.controls.hora.touched && formulario.controls.hora.invalid) {
            <mat-error>Indique la hora en formato HH:mm</mat-error>
          }
        </mat-form-field>

        @if (editando) {
          <mat-form-field>
            <mat-label>Estado</mat-label>
            <mat-select formControlName="estado">
              @for (estado of estados; track estado) { <mat-option [value]="estado">{{ estado }}</mat-option> }
            </mat-select>
          </mat-form-field>
        }

        <mat-form-field class="campo-completo">
          <mat-label>Comentario</mat-label>
          <textarea matInput rows="2" formControlName="comentario"
            placeholder="Impresión del cliente u observaciones de la visita"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions class="acciones-formulario">
      <button mat-stroked-button type="button" (click)="cerrar()">Cancelar</button>
      <button mat-flat-button class="acento" type="button" [disabled]="guardando()" (click)="guardar()">
        <mat-icon>event_available</mat-icon>
        {{ guardando() ? 'Guardando…' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content { padding-top: 6px !important; }
    mat-dialog-actions { padding: 14px 24px 18px !important; }
  `],
})
export class VisitaDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(VisitasController);
  private readonly referencia = inject<MatDialogRef<VisitaDialogo, boolean>>(MatDialogRef);
  private readonly datos = inject<DatosVisitaDialogo>(MAT_DIALOG_DATA);

  readonly inmuebles = this.controlador.inmueblesOfertables;
  readonly clientes = this.controlador.clientes;
  readonly estados = ESTADOS_VISITA;

  readonly editando = this.datos.visita !== null;
  readonly guardando = signal(false);

  readonly formulario = this.formularios.group({
    inmuebleId: [null as number | null, Validators.required],
    clienteId: [null as number | null, Validators.required],
    fecha: ['', Validators.required],
    hora: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)]],
    estado: ['Programada'],
    comentario: [''],
  });

  constructor() {
    const visita = this.datos.visita;
    if (visita) {
      this.formulario.patchValue({
        inmuebleId: visita.inmueble.id,
        clienteId: visita.cliente.id,
        fecha: visita.fecha,
        hora: visita.hora.slice(0, 5),
        estado: visita.estado,
        comentario: visita.comentario ?? '',
      });
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const cuerpo: Record<string, unknown> = {
      clienteId: valores.clienteId,
      fecha: valores.fecha,
      hora: valores.hora,
    };
    if (valores.comentario) cuerpo['comentario'] = valores.comentario;
    // El inmueble solo se envía al crear: en una visita existente no se cambia.
    if (!this.editando) cuerpo['inmuebleId'] = valores.inmuebleId;
    else if (valores.estado) cuerpo['estado'] = valores.estado;

    this.guardando.set(true);
    this.controlador.guardar(this.datos.visita?.id ?? null, cuerpo).subscribe({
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
