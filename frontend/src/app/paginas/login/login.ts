import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { SesionService } from '../../nucleo/sesion.service';

/** Cuentas de demostración, para no tener que buscarlas en el README. */
interface CuentaDemo {
  rol: string;
  email: string;
  descripcion: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressBarModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formularios = inject(FormBuilder);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly verPassword = signal(false);

  readonly formulario = this.formularios.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly cuentas: CuentaDemo[] = [
    { rol: 'Administrador', email: 'admin@inmogestion360.ec', descripcion: 'Acceso total, panel y usuarios' },
    { rol: 'Agente', email: 'agente.machala@inmogestion360.ec', descripcion: 'Inmuebles, visitas, contratos y pagos' },
    { rol: 'Arrendatario', email: 'andrea.mendoza@correo.com', descripcion: 'Solo sus contratos y sus cuotas' },
  ];

  readonly passwordDemo = 'Inmo.2026';

  usar(cuenta: CuentaDemo): void {
    this.formulario.patchValue({ email: cuenta.email, password: this.passwordDemo });
    this.error.set(null);
  }

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.error.set(null);
    const { email, password } = this.formulario.getRawValue();

    this.sesion.login(email, password).subscribe({
      next: () => {
        this.enviando.set(false);
        const volverA = new URLSearchParams(window.location.search).get('volverA');
        void this.router.navigateByUrl(volverA ?? this.sesion.rutaInicial());
      },
      error: (respuesta: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(
          respuesta.status === 0
            ? 'No se pudo contactar con el servidor. Verifique que el backend esté en ejecución en el puerto 3000.'
            : respuesta.status === 401
              ? 'Credenciales incorrectas.'
              : 'No se pudo iniciar sesión. Revise los datos ingresados.',
        );
      },
    });
  }
}
