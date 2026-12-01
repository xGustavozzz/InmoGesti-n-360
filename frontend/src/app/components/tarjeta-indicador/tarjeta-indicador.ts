import { Component, booleanAttribute, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Tarjeta numérica del panel: un valor grande con su rótulo y una nota. */
@Component({
  selector: 'app-tarjeta-indicador',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <article class="tarjeta" [class.destacada]="destacada()" [class.alerta]="alerta()">
      <header>
        <mat-icon>{{ icono() }}</mat-icon>
        <span class="rotulo">{{ rotulo() }}</span>
      </header>
      <strong class="cifra">{{ valor() }}</strong>
      @if (nota()) { <small class="nota">{{ nota() }}</small> }
    </article>
  `,
  styles: [`
    .tarjeta {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 15px 17px 16px;
      background: var(--blanco);
      border: 3px solid var(--tinta);
      box-shadow: 5px 5px 0 var(--tinta);
      height: 100%;
    }
    .tarjeta.destacada { background: var(--lima); }
    .tarjeta.alerta { background: #fff1ec; border-color: var(--coral-oscuro); box-shadow: 5px 5px 0 var(--coral-oscuro); }

    header { display: flex; align-items: center; gap: 7px; }
    header mat-icon { font-size: 19px; width: 19px; height: 19px; color: var(--concreto-700); }
    .tarjeta.alerta header mat-icon { color: var(--coral-oscuro); }

    .rotulo {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .7px;
      color: var(--concreto-700);
      line-height: 1.25;
    }
    .tarjeta.alerta .rotulo { color: var(--coral-oscuro); }

    .cifra {
      font-family: var(--fuente-titulo);
      font-weight: 900;
      font-size: 32px;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }

    .nota { font-size: 11px; font-weight: 600; color: var(--concreto-500); }
    .tarjeta.alerta .nota { color: var(--coral-oscuro); }
  `],
})
export class TarjetaIndicador {
  readonly rotulo = input.required<string>();
  /** Acepta null porque los pipes de moneda y número pueden devolverlo. */
  readonly valor = input.required<string | number | null>();
  readonly icono = input<string>('insights');
  readonly nota = input<string | null>('');
  // `booleanAttribute` permite escribir el atributo suelto: <app-... destacada>
  readonly destacada = input(false, { transform: booleanAttribute });
  readonly alerta = input(false, { transform: booleanAttribute });
}
