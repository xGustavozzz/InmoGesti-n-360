import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Observable } from 'rxjs';

import { CatalogosController } from '../../controlador/catalogos.controller';
import { Arrendatario, Cliente, Propietario } from '../../modelos/modelos';

export type TipoPersona = 'propietario' | 'cliente' | 'arrendatario';

export interface DatosPersonaDialogo {
  tipo: TipoPersona;
  persona: Propietario | Cliente | Arrendatario | null;
}

const ROTULOS: Record<TipoPersona, string> = {
  propietario: 'propietario',
  cliente: 'cliente interesado',
  arrendatario: 'arrendatario',
};

/**
 * Formulario común a las tres fichas de personas. Propietario y arrendatario
 * añaden dirección, y el arrendatario además ocupación, referencias y estado.
 */
@Component({
  selector: 'app-persona-dialogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressBarModule, MatSelectModule,
  ],
  templateUrl: './persona-dialogo.html',
  styles: [`
    mat-dialog-content { padding-top: 6px !important; max-height: 64vh; }
    mat-dialog-actions { padding: 14px 24px 18px !important; }
  `],
})
export class PersonaDialogo {
  private readonly formularios = inject(FormBuilder);
  private readonly controlador = inject(CatalogosController);
  private readonly referencia = inject<MatDialogRef<PersonaDialogo, boolean>>(MatDialogRef);
  readonly datos = inject<DatosPersonaDialogo>(MAT_DIALOG_DATA);

  readonly rotulo = ROTULOS[this.datos.tipo];
  readonly editando = this.datos.persona !== null;
  readonly guardando = signal(false);
  readonly pideDireccion = this.datos.tipo !== 'cliente';
  readonly esArrendatario = this.datos.tipo === 'arrendatario';

  readonly formulario = this.formularios.group({
    identificacion: ['', [Validators.required, Validators.pattern(/^\d{10}(\d{3})?$/)]],
    nombres: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    apellidos: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    telefono: ['', [Validators.required, Validators.maxLength(30)]],
    email: ['', [Validators.email]],
    direccion: [''],
    ocupacion: [''],
    referencias: [''],
    estado: ['Activo'],
  });

  constructor() {
    const persona = this.datos.persona;
    if (persona) {
      this.formulario.patchValue({
        identificacion: persona.identificacion,
        nombres: persona.nombres,
        apellidos: persona.apellidos,
        telefono: persona.telefono,
        email: persona.email ?? '',
        direccion: 'direccion' in persona ? (persona.direccion ?? '') : '',
        ocupacion: 'ocupacion' in persona ? (persona.ocupacion ?? '') : '',
        referencias: 'referencias' in persona ? (persona.referencias ?? '') : '',
        estado: 'estado' in persona ? persona.estado : 'Activo',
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
      identificacion: valores.identificacion,
      nombres: valores.nombres,
      apellidos: valores.apellidos,
      telefono: valores.telefono,
    };
    if (valores.email) cuerpo['email'] = valores.email;
    if (this.pideDireccion && valores.direccion) cuerpo['direccion'] = valores.direccion;
    if (this.esArrendatario) {
      if (valores.ocupacion) cuerpo['ocupacion'] = valores.ocupacion;
      if (valores.referencias) cuerpo['referencias'] = valores.referencias;
      cuerpo['estado'] = valores.estado;
    }

    const id = this.datos.persona?.id ?? null;
    this.guardando.set(true);
    this.peticion(id, cuerpo).subscribe({
      next: () => {
        this.guardando.set(false);
        this.referencia.close(true);
      },
      error: () => this.guardando.set(false),
    });
  }

  private peticion(id: number | null, cuerpo: Record<string, unknown>): Observable<unknown> {
    switch (this.datos.tipo) {
      case 'propietario':
        return this.controlador.guardarPropietario(id, cuerpo);
      case 'cliente':
        return this.controlador.guardarCliente(id, cuerpo);
      default:
        return this.controlador.guardarArrendatario(id, cuerpo);
    }
  }

  cerrar(): void {
    this.referencia.close(false);
  }
}
