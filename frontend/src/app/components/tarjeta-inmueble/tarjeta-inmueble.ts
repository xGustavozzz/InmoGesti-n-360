import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Inmueble } from '../../modelos/modelos';
import { claseSello } from '../../modelos/tipos';
import { urlArchivo } from '../../nucleo/api';

/** Tarjeta del catálogo: fotografía principal y datos resumidos (RF-05). */
@Component({
  selector: 'app-tarjeta-inmueble',
  standalone: true,
  imports: [CurrencyPipe, MatButtonModule, MatIconModule],
  templateUrl: './tarjeta-inmueble.html',
  styleUrl: './tarjeta-inmueble.css',
})
export class TarjetaInmueble {
  readonly inmueble = input.required<Inmueble>();
  readonly verDetalle = output<number>();

  readonly imagen = computed(() => {
    const galeria = this.inmueble().imagenes ?? [];
    const principal = galeria.find((img) => img.esPrincipal) ?? galeria[0];
    return principal ? urlArchivo(principal.url) : '';
  });

  readonly sello = computed(() => claseSello(this.inmueble().disponibilidad));

  /** Resumen de características según el tipo, para no mostrar campos vacíos. */
  readonly caracteristicas = computed<string[]>(() => {
    const i = this.inmueble();
    const partes: string[] = [`${i.superficieM2} m²`];
    if (i.habitaciones !== null) partes.push(`${i.habitaciones} hab.`);
    if (i.banos !== null) partes.push(`${i.banos} baños`);
    if (i.numeroAccesos !== null) partes.push(`${i.numeroAccesos} accesos`);
    if (i.acondicionamiento) partes.push(i.acondicionamiento);
    return partes;
  });

  /** Si falla la URL se deja un marcador para no mostrar una imagen rota. */
  alFallarImagen(evento: Event): void {
    const elemento = evento.target as HTMLImageElement;
    elemento.style.display = 'none';
    elemento.parentElement?.classList.add('sin-imagen');
  }
}
