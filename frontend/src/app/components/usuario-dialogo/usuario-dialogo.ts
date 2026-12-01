import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { CatalogosController } from '../../controlador/catalogos.controller';
import { Usuario } from '../../modelos/modelos';
import { ROLES, RolUsuario } from '../../modelos/tipos';

export interface DatosUsuarioDialogo {
  usuario: Usuario | null;
}

/**
 * Cuentas de acceso. Un usuario con rol Arrendatario debe quedar vinculado a
 * su ficha, porque de ese vínculo depende lo que verá en su portal.
 */
@Component({
  selector: 'app-usuario-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatProgressBarModule, MatSelectModule, MatSlideToggleModule,
  ],
  template: `
    <h2 mat-dialog-title class="titulo-industrial">
      {{ editando ? 'Editar cuenta' : 'Crear cuenta de acceso' }}
    </h2>

    @if (guardando()) { <mat-progress-bar mode="indeterminate" /> }

    <mat-dialog-content>
      <form [formGroup]="formulario" class="grilla-2" novalidate>
        <mat-form-field>
          <mat-label>Nombre completo</mat-label>
          <input matInput formControlName="nombres" placeholder="Lorena Castillo" />
          @if (formulario.controls.nombres.touched && formulario.controls.nombres.invalid) {
            <mat-error>El nombre es obligatorio</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Correo electrónico</mat-label>
          <input matInput type="email" formControlName="email" placeholder="agente@inmogestion360.ec" />
          @if (formulario.controls.email.touched && formulario.controls.email.invalid) {
            <mat-error>Indique un correo válido</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>{{ editando ? 'Nueva contraseña (opcional)' : 'Contraseña' }}</mat-label>
          <input matInput type="password" formControlName="password" autocomplete="new-password" />
          <mat-hint>Mínimo 8 caracteres</mat-hint>
          @if (formulario.controls.password.touched && formulario.controls.password.invalid) {
            <mat-error>La contraseña debe tener al menos 8 caracteres</mat-error>
          }
        </mat-form-field>

        <mat-form-field>
          <mat-label>Rol</mat-label>
          <mat-select formControlName="rol">
            @for (rol of roles; track rol) { <mat-option [value]="rol">{{ rol }}</mat-option> }
          </mat-select>
        </mat-form-field>

        @if (esArrendatario()) {
          <mat-form-field class="campo-completo">
            <mat-label>Ficha de arrendatario vinculada</mat-label>
            <mat-select formControlName="arrendatarioId">
              @for (arrendatario of arrendatarios(); track arrendatario.id) {
                <mat-option [value]="arrendatario.id">
                  {{ arrendatario.apellidos }} {{ arrendatario.nombres }} — {{ arrendatario.identificacion }}
                </mat-option>
              }
            </mat-select>
            <mat-hint>El portal mostrará únicamente los contratos y cuotas de esta ficha</mat-hint>
            @if (formulario.controls.arrendatarioId.touched && formulario.controls.arrendatarioId.invalid) {
              <mat-error>Seleccione la ficha del arrendatario</mat-error>
            }
          </mat-form-field>
        }

        <div class="campo-toggle campo-completo">
          <mat-slide-toggle formControlName="activo">Cuenta activa</mat-slide-toggle>
          <small>Una cuenta desactivada no puede iniciar sesión ni usar tokens ya emitidos</small>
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
    mat-dialog-content { padding-top: 6px !important; max-height: 60vh; }
    mat-dialog-actions { padding: 14px 24px 18px !important; }
    .campo-toggle { display: flex; flex-direction: column; gap: 5px; padding: 6px 0 12px; }
    .campo-toggle small { font-size: 11.5px; color: var(--concreto-500); font-weight: 600; }
  `],
})
export class UsuarioDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(CatalogosController);
  private readonly referencia = inject<MatDialogRef<UsuarioDialogo, boolean>>(MatDialogRef);
  private readonly datos = inject<DatosUsuarioDialogo>(MAT_DIALOG_DATA);

  readonly roles = ROLES;
  readonly arrendatarios = this.controlador.arrendatariosParaCuenta;
  readonly editando = this.datos.usuario !== null;
  readonly guardando = signal(false);

  readonly rolElegido = signal<RolUsuario>('Agente');
  readonly esArrendatario = computed(() => this.rolElegido() === 'Arrendatario');

  readonly formulario = this.formularios.group({
    nombres: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(8)]],
    rol: ['Agente' as RolUsuario, Validators.required],
    arrendatarioId: [null as number | null],
    activo: [true],
  });

  constructor() {
    this.controlador.cargarArrendatariosParaCuenta();

    const usuario = this.datos.usuario;
    if (usuario) {
      this.formulario.patchValue({
        nombres: usuario.nombres,
        email: usuario.email,
        rol: usuario.rol,
        arrendatarioId: usuario.arrendatario?.id ?? null,
        activo: usuario.activo,
      });
      this.rolElegido.set(usuario.rol);
    } else {
      // Al crear, la contraseña es obligatoria; al editar solo si se cambia.
      this.formulario.controls.password.addValidators(Validators.required);
    }

    this.aplicarReglas();
    this.formulario.controls.rol.valueChanges.subscribe((rol) => {
      if (rol) this.rolElegido.set(rol);
      this.aplicarReglas();
    });
  }

  private aplicarReglas(): void {
    const control = this.formulario.controls.arrendatarioId;
    control.setValidators(this.esArrendatario() ? [Validators.required] : []);
    control.updateValueAndValidity({ emitEvent: false });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const cuerpo: Record<string, unknown> = {
      nombres: valores.nombres,
      email: valores.email,
      rol: valores.rol,
      activo: valores.activo,
    };
    if (valores.password) cuerpo['password'] = valores.password;
    if (this.esArrendatario()) cuerpo['arrendatarioId'] = valores.arrendatarioId;

    this.guardando.set(true);
    this.controlador.guardarUsuario(this.datos.usuario?.id ?? null, cuerpo).subscribe({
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
