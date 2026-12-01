import { Component, computed, input } from '@angular/core';

import { Serie } from '../../modelos/modelos';

interface Barra extends Serie {
  porcentaje: number;
}

/**
 * Gráfico de barras horizontales dibujado con CSS. No se usa una librería
 * externa: la serie llega ya agregada desde el backend y basta con escalarla.
 */
@Component({
  selector: 'app-grafico-barras',
  standalone: true,
  template: `
    <figure class="grafico">
      <figcaption>
        <strong class="titulo-industrial">{{ titulo() }}</strong>
        @if (subtitulo()) { <small>{{ subtitulo() }}</small> }
      </figcaption>

      @if (barras().length === 0) {
        <p class="sin-datos">Sin datos para mostrar.</p>
      } @else {
        <ul>
          @for (barra of barras(); track barra.etiqueta) {
            <li>
              <span class="etiqueta" [title]="barra.etiqueta">{{ barra.etiqueta }}</span>
              <span class="carril">
                <span class="relleno" [style.width.%]="barra.porcentaje"></span>
              </span>
              <span class="valor">{{ barra.valor }}</span>
            </li>
          }
        </ul>
      }
    </figure>
  `,
  styleUrl: './grafico-barras.css',
})
export class GraficoBarras {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>('');
  readonly datos = input.required<Serie[]>();

  /** El máximo define la escala; con todo en cero no se dibuja relleno. */
  readonly barras = computed<Barra[]>(() => {
    const serie = this.datos();
    const maximo = Math.max(...serie.map((s) => s.valor), 0);
    return serie.map((s) => ({ ...s, porcentaje: maximo === 0 ? 0 : (s.valor / maximo) * 100 }));
  });
}
