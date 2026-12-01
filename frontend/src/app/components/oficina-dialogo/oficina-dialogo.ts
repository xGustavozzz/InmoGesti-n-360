import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { CatalogosController } from '../../controlador/catalogos.controller';
import { Oficina } from '../../modelos/modelos';

export interface DatosOficinaDialogo {
  oficina: Oficina | null;
}

@Component({
  selector: 'app-oficina-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressBarModule, MatSlideToggleModule,
  ],
  template: `
    <h2 mat-dialog-title class="titulo-industrial">
      {{ editando ? 'Editar oficina' : 'Registrar oficina' }}
    </h2>

    @if (guardando()) { <mat-progress-bar mode="indeterminate" /> }

    <mat-dialog-content>
      <form [formGroup]="formulario" class="grilla-2" novalidate>
        <mat-form-field class="campo-completo">
          <mat-label>Nombre de la oficina</mat-label>
          <input matInput formControlName="nombre" placeholder="InmoGestión 360 · Machala Centro" />
          @if (formulario.controls.nombre.touched && formulario.controls.nombre.invalid) {
            <mat-error>Indique un nombre de al menos 3 caracteres</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Cantón</mat-label>
          <input matInput formControlName="canton" placeholder="Machala" />
          @if (formulario.controls.canton.touched && formulario.controls.canton.invalid) {
            <mat-error>El cantón es obligatorio</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Ciudad o provincia</mat-label>
          <input matInput formControlName="ciudad" placeholder="El Oro" />
          @if (formulario.controls.ciudad.touched && formulario.controls.ciudad.invalid) {
            <mat-error>La ciudad es obligatoria</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="campo-completo">
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" placeholder="Av. 25 de Junio y Bolívar" />
          @if (formulario.controls.direccion.touched && formulario.controls.direccion.invalid) {
            <mat-error>La dirección es obligatoria</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Teléfono</mat-label>
          <input matInput formControlName="telefono" placeholder="07-293-1000" />
          @if (formulario.controls.telefono.touched && formulario.controls.telefono.invalid) {
            <mat-error>El teléfono es obligatorio</mat-error>
          }
        </mat-form-field>

        <div class="campo-toggle">
          <mat-slide-toggle formControlName="activa">Oficina activa</mat-slide-toggle>
          <small>Las oficinas inactivas no aparecen en los selectores</small>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions class="acciones-formulario">
      <button mat-stroked-button type="button" (click)="cerrar()">Cancelar</button>
      <button mat-flat-button class="acento" type="button" [disabled]="guardando()" (click)="guardar()">
        <mat-icon>save</mat-icon>
        {{ guardando() ? 'Guardando…' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content { padding-top: 6px !important; }
    mat-dialog-actions { padding: 14px 24px 18px !important; }
    .campo-toggle {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 6px 0 14px;
    }
    .campo-toggle small { font-size: 11.5px; color: var(--concreto-500); font-weight: 600; }
  `],
})
export class OficinaDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(CatalogosController);
  private readonly referencia = inject<MatDialogRef<OficinaDialogo, boolean>>(MatDialogRef);
  private readonly datos = inject<DatosOficinaDialogo>(MAT_DIALOG_DATA);

  readonly editando = this.datos.oficina !== null;
  readonly guardando = signal(false);

  readonly formulario = this.formularios.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    canton: ['', [Validators.required, Validators.maxLength(80)]],
    ciudad: ['', [Validators.required, Validators.maxLength(80)]],
    direccion: ['', [Validators.required, Validators.maxLength(160)]],
    telefono: ['', [Validators.required, Validators.maxLength(30)]],
    activa: [true],
  });

  constructor() {
    if (this.datos.oficina) this.formulario.patchValue(this.datos.oficina);
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.controlador.guardarOficina(this.datos.oficina?.id ?? null, this.formulario.getRawValue()).subscribe({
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
