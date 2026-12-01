import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { InmueblesController } from '../../controlador/inmuebles.controller';
import { AvisosService } from '../../nucleo/avisos.service';
import { urlArchivo } from '../../nucleo/api';
import { Inmueble } from '../../modelos/modelos';
import { pedirConfirmacion } from '../confirmar/confirmar';

export interface DatosImagenesDialogo {
  inmueble: Inmueble;
}

const FORMATOS = ['image/jpeg', 'image/png', 'image/webp'];
const MAXIMO_MB = 3;

/** Galería de un inmueble: subir, marcar principal y eliminar (RF-24). */
@Component({
  selector: 'app-imagenes-dialogo',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './imagenes-dialogo.html',
  styleUrl: './imagenes-dialogo.css',
})
export class ImagenesDialogo {
  private readonly controlador = inject(InmueblesController);
  private readonly avisos = inject(AvisosService);
  private readonly dialogo = inject(MatDialog);
  private readonly referencia = inject<MatDialogRef<ImagenesDialogo>>(MatDialogRef);
  readonly datos = inject<DatosImagenesDialogo>(MAT_DIALOG_DATA);

  readonly imagenes = this.controlador.imagenes;
  readonly subiendo = this.controlador.subiendo;
  readonly maximoMb = MAXIMO_MB;

  constructor() {
    this.controlador.cargarImagenes(this.datos.inmueble.id);
  }

  enlace(url: string): string {
    return urlArchivo(url);
  }

  /** Se valida en el cliente antes de gastar una petición; el backend repite la comprobación. */
  elegirArchivo(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0];
    if (!archivo) return;

    if (!FORMATOS.includes(archivo.type)) {
      this.avisos.error(`Formato no admitido (${archivo.type || 'desconocido'}). Use JPEG, PNG o WebP.`);
      entrada.value = '';
      return;
    }
    if (archivo.size > MAXIMO_MB * 1024 * 1024) {
      this.avisos.error(`La imagen pesa ${(archivo.size / 1024 / 1024).toFixed(1)} MB y el máximo es ${MAXIMO_MB} MB.`);
      entrada.value = '';
      return;
    }

    this.controlador.subirImagen(this.datos.inmueble.id, archivo);
    entrada.value = '';
  }

  marcarPrincipal(imagenId: number): void {
    this.controlador.marcarPrincipal(this.datos.inmueble.id, imagenId);
  }

  eliminar(imagenId: number, nombre: string | null): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Eliminar imagen',
      mensaje: 'La imagen se borrará del inmueble y el archivo se eliminará del servidor. Esta acción no se puede deshacer.',
      detalles: nombre ? [`Archivo: ${nombre}`] : undefined,
      confirmar: 'Eliminar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminarImagen(this.datos.inmueble.id, imagenId);
    });
  }

  alFallarImagen(evento: Event): void {
    (evento.target as HTMLImageElement).classList.add('rota');
  }

  cerrar(): void {
    this.referencia.close();
  }
}
