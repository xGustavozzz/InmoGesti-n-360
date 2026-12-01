import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { SesionService } from '../../nucleo/sesion.service';

/** Ruta inexistente (RF-10): devuelve al usuario a su pantalla inicial. */
@Component({
  selector: 'app-no-encontrado',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <section class="bloque panel-brutal">
      <span class="codigo titulo-industrial">404</span>
      <h2 class="titulo-pagina">Esta página no existe</h2>
      <p>
        La dirección que intentó abrir no corresponde a ninguna sección del sistema.
        Puede volver al inicio y continuar desde el menú.
      </p>
      <button mat-flat-button class="acento" type="button" (click)="volver()">
        <mat-icon>home</mat-icon>
        Volver al inicio
      </button>
    </section>
  `,
  styles: [`
    .bloque {
      max-width: 540px;
      margin: 56px auto;
      padding: 38px 34px;
      text-align: center;
    }
    .codigo {
      display: block;
      font-size: 86px;
      line-height: 1;
      color: var(--coral);
      -webkit-text-stroke: 3px var(--tinta);
    }
    h2 { margin: 10px 0 12px; }
    p {
      margin: 0 auto 22px;
      max-width: 44ch;
      font-size: 14px;
      line-height: 1.6;
      color: var(--concreto-700);
    }
  `],
})
export class NoEncontrado {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  volver(): void {
    void this.router.navigate([this.sesion.autenticado() ? this.sesion.rutaInicial() : '/login']);
  }
}
