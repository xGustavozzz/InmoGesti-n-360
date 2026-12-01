import { CurrencyPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { SerieIngresos } from '../../modelos/modelos';

interface Punto {
  etiqueta: string;
  cobrado: number;
  facturado: number;
  x: number;
  yCobrado: number;
  yFacturado: number;
}

const ANCHO = 520;
const ALTO = 200;
const MARGEN_X = 8;
const MARGEN_Y = 12;

/**
 * Serie temporal de facturación frente a cobranza. Se dibuja en SVG con una
 * escala lineal calculada sobre el máximo de la serie.
 */
@Component({
  selector: 'app-grafico-lineas',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <figure class="grafico">
      <figcaption>
        <div>
          <strong class="titulo-industrial">{{ titulo() }}</strong>
          @if (subtitulo()) { <small>{{ subtitulo() }}</small> }
        </div>
        <ul class="leyenda">
          <li><span class="muestra facturado"></span>Facturado</li>
          <li><span class="muestra cobrado"></span>Cobrado</li>
        </ul>
      </figcaption>

      @if (puntos().length < 2) {
        <p class="sin-datos">Se necesitan al menos dos períodos para trazar la serie.</p>
      } @else {
        <svg [attr.viewBox]="'0 0 ' + ancho + ' ' + alto" class="trazo" role="img" [attr.aria-label]="titulo()">
          <!-- Rejilla de referencia -->
          @for (linea of rejilla(); track linea) {
            <line [attr.x1]="0" [attr.x2]="ancho" [attr.y1]="linea" [attr.y2]="linea" class="guia" />
          }

          <polyline [attr.points]="lineaFacturado()" class="serie facturado" />
          <polyline [attr.points]="lineaCobrado()" class="serie cobrado" />

          @for (punto of puntos(); track punto.etiqueta) {
            <circle [attr.cx]="punto.x" [attr.cy]="punto.yCobrado" r="4" class="nodo cobrado" />
          }
        </svg>

        <div class="eje">
          @for (punto of puntos(); track punto.etiqueta) {
            <span [title]="punto.etiqueta + ': cobrado ' + punto.cobrado">{{ punto.etiqueta.slice(5) }}</span>
          }
        </div>

        <p class="pie">
          Máximo facturado en el período: <strong>{{ maximo() | currency: 'USD' : 'symbol-narrow' : '1.0-0' }}</strong>
        </p>
      }
    </figure>
  `,
  styleUrl: './grafico-lineas.css',
})
export class GraficoLineas {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>('');
  readonly datos = input.required<SerieIngresos[]>();

  readonly ancho = ANCHO;
  readonly alto = ALTO;

  readonly maximo = computed(() =>
    Math.max(...this.datos().map((s) => Math.max(s.facturado, s.valor)), 1),
  );

  readonly puntos = computed<Punto[]>(() => {
    const serie = this.datos();
    if (serie.length === 0) return [];

    const maximo = this.maximo();
    const utilX = ANCHO - MARGEN_X * 2;
    const utilY = ALTO - MARGEN_Y * 2;
    const paso = serie.length === 1 ? 0 : utilX / (serie.length - 1);

    return serie.map((s, indice) => ({
      etiqueta: s.etiqueta,
      cobrado: s.valor,
      facturado: s.facturado,
      x: MARGEN_X + paso * indice,
      yCobrado: MARGEN_Y + utilY - (s.valor / maximo) * utilY,
      yFacturado: MARGEN_Y + utilY - (s.facturado / maximo) * utilY,
    }));
  });

  readonly lineaCobrado = computed(() =>
    this.puntos().map((p) => `${p.x},${p.yCobrado}`).join(' '),
  );

  readonly lineaFacturado = computed(() =>
    this.puntos().map((p) => `${p.x},${p.yFacturado}`).join(' '),
  );

  readonly rejilla = computed(() => {
    const utilY = ALTO - MARGEN_Y * 2;
    return [0, 0.25, 0.5, 0.75, 1].map((fraccion) => MARGEN_Y + utilY * fraccion);
  });
}
