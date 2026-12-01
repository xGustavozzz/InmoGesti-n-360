import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CatalogoController } from '../../controlador/catalogo.controller';
import { ReportesService } from '../../servicios/reportes.service';
import { SesionService } from '../../nucleo/sesion.service';
import { AvisosService } from '../../nucleo/avisos.service';
import { urlArchivo } from '../../nucleo/api';
import { claseSello } from '../../modelos/tipos';

@Component({
  selector: 'app-catalogo-detalle',
  standalone: true,
  imports: [CurrencyPipe, MatButtonModule, MatDividerModule, MatIconModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './catalogo-detalle.html',
  styleUrl: './catalogo-detalle.css',
})
export class CatalogoDetalle implements OnInit {
  /** Llega desde la ruta `catalogo/:id` por `withComponentInputBinding`. */
  readonly id = input.required<string>();

  private readonly controlador = inject(CatalogoController);
  private readonly reportes = inject(ReportesService);
  private readonly sesion = inject(SesionService);
  private readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);

  readonly inmueble = this.controlador.seleccionado;
  readonly contratos = this.controlador.contratosDelInmueble;
  readonly cargando = this.controlador.cargandoDetalle;
  readonly esPersonal = this.sesion.esPersonal;

  readonly indiceImagen = signal(0);
  readonly descargando = signal(false);

  readonly galeria = computed(() =>
    (this.inmueble()?.imagenes ?? [])
      .slice()
      .sort((a, b) => Number(b.esPrincipal) - Number(a.esPrincipal) || a.orden - b.orden)
      .map((img) => ({ ...img, enlace: urlArchivo(img.url) })),
  );

  readonly imagenActual = computed(() => this.galeria()[this.indiceImagen()]?.enlace ?? '');

  /** Pares etiqueta/valor de las características que aplican a este tipo. */
  readonly caracteristicas = computed<{ etiqueta: string; valor: string }[]>(() => {
    const i = this.inmueble();
    if (!i) return [];

    const filas: { etiqueta: string; valor: string }[] = [
      { etiqueta: 'Superficie', valor: `${i.superficieM2} m²` },
    ];
    if (i.habitaciones !== null) filas.push({ etiqueta: 'Habitaciones', valor: String(i.habitaciones) });
    if (i.banos !== null) filas.push({ etiqueta: 'Baños', valor: String(i.banos) });
    if (i.cocinas !== null) filas.push({ etiqueta: 'Cocinas', valor: String(i.cocinas) });
    if (i.parcelaM2 !== null) filas.push({ etiqueta: 'Parcela', valor: `${i.parcelaM2} m²` });
    if (i.urbanizacion) filas.push({ etiqueta: 'Urbanización', valor: i.urbanizacion });
    if (i.equipamiento?.length) filas.push({ etiqueta: 'Equipamiento', valor: i.equipamiento.join(', ') });
    if (i.numeroAccesos !== null) filas.push({ etiqueta: 'Número de accesos', valor: String(i.numeroAccesos) });
    if (i.acondicionamiento) filas.push({ etiqueta: 'Acondicionamiento', valor: i.acondicionamiento });
    return filas;
  });

  readonly sello = computed(() => claseSello(this.inmueble()?.disponibilidad ?? ''));

  ngOnInit(): void {
    const identificador = Number(this.id());
    this.controlador.cargarDetalle(identificador);
    if (this.esPersonal()) this.controlador.cargarContratos(identificador);
  }

  elegirImagen(indice: number): void {
    this.indiceImagen.set(indice);
  }

  alFallarImagen(evento: Event): void {
    (evento.target as HTMLImageElement).src =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
          '<rect width="400" height="300" fill="%23e3ddcf"/>' +
          '<text x="200" y="155" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%238a8578">' +
          'Imagen no disponible</text></svg>',
      );
  }

  /** Ficha imprimible generada por el backend (RF-09). */
  descargarFicha(): void {
    const inmueble = this.inmueble();
    if (!inmueble) return;

    this.descargando.set(true);
    this.reportes.descargar(`inmueble/${inmueble.id}.pdf`).subscribe({
      next: ({ blob }) => {
        this.descargando.set(false);
        this.reportes.abrir(blob);
        this.avisos.informacion('La ficha se abrió en una pestaña nueva; desde allí puede imprimirla o guardarla.');
      },
      error: () => this.descargando.set(false),
    });
  }

  volver(): void {
    void this.router.navigate(['/catalogo']);
  }
}
