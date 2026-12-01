import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Mensajes al usuario en un único lugar, para que todos se vean igual. */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly snack = inject(MatSnackBar);

  exito(mensaje: string): void {
    this.snack.open(mensaje, 'Cerrar', { duration: 3500, panelClass: 'aviso-exito' });
  }

  error(mensaje: string): void {
    this.snack.open(mensaje, 'Cerrar', { duration: 6000, panelClass: 'aviso-error' });
  }

  informacion(mensaje: string): void {
    this.snack.open(mensaje, 'Cerrar', { duration: 4000, panelClass: 'aviso-info' });
  }
}
