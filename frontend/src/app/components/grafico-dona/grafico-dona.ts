import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { Serie } from '../../modelos/modelos';

interface Sector extends Serie {
  color: string;
  porcentaje: number;
  /** Atributos del arco SVG, calculados sobre una circunferencia conocida. */
  trazo: string;
  desplazamiento: number;
}

const COLORES = ['#d7ff3e', '#1f6f54', '#3e7cff', '#ff5a3c', '#8a8578', '#9a6b00', '#45506b'];

const RADIO = 56;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

/**
 * Anillo de proporciones en SVG. Cada sector se dibuja como un trazo parcial
 * de la misma circunferencia, desplazado por la suma de los anteriores.
 */
@Component({
  selector: 'app-grafico-dona',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <figure class="grafico">
      <figcaption>
        <strong class="titulo-industrial">{{ titulo() }}</strong>
        @if (subtitulo()) { <small>{{ subtitulo() }}</small> }
      </figcaption>

      @if (total() === 0) {
        <p class="sin-datos">Sin datos para mostrar.</p>
      } @else {
        <div class="cuerpo">
          <svg viewBox="0 0 140 140" class="anillo" role="img" [attr.aria-label]="titulo()">
            <circle cx="70" cy="70" [attr.r]="radio" class="pista" />
            @for (sector of sectores(); track sector.etiqueta) {
              <circle
                cx="70"
                cy="70"
                [attr.r]="radio"
                [attr.stroke]="sector.color"
                [attr.stroke-dasharray]="sector.trazo"
                [attr.stroke-dashoffset]="sector.desplazamiento"
                class="sector" />
            }
            <text x="70" y="66" class="cifra">{{ total() }}</text>
            <text x="70" y="82" class="rotulo">{{ unidad() }}</text>
          </svg>

          <ul class="leyenda">
            @for (sector of sectores(); track sector.etiqueta) {
              <li>
                <span class="punto" [style.background]="sector.color"></span>
                <span class="nombre" [title]="sector.etiqueta">{{ sector.etiqueta }}</span>
                <span class="cuenta">{{ sector.valor }}</span>
                <span class="porcentaje">{{ sector.porcentaje | number: '1.0-1' }}%</span>
              </li>
            }
          </ul>
        </div>
      }
    </figure>
  `,
  styleUrl: './grafico-dona.css',
})
export class GraficoDona {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>('');
  readonly unidad = input<string>('total');
  readonly datos = input.required<Serie[]>();

  readonly radio = RADIO;

  readonly total = computed(() => this.datos().reduce((suma, s) => suma + s.valor, 0));

  readonly sectores = computed<Sector[]>(() => {
    const total = this.total();
    if (total === 0) return [];

    let acumulado = 0;
    return this.datos().map((serie, indice) => {
      const fraccion = serie.valor / total;
      const largo = fraccion * CIRCUNFERENCIA;
      // El desplazamiento negativo hace que cada sector empiece donde acabó el anterior.
      const sector: Sector = {
        ...serie,
        color: COLORES[indice % COLORES.length],
        porcentaje: fraccion * 100,
        trazo: `${largo} ${CIRCUNFERENCIA - largo}`,
        desplazamiento: -acumulado,
      };
      acumulado += largo;
      return sector;
    });
  });
}
