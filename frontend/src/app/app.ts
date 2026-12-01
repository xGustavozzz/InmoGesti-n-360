import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { SesionService } from './nucleo/sesion.service';

interface Enlace {
  ruta: string;
  etiqueta: string;
  icono: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatMenuModule, MatDividerModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly usuario = this.sesion.usuario;
  readonly autenticado = this.sesion.autenticado;
  readonly menuAbierto = signal(false);

  /** La navegación cambia por completo según el rol de la sesión. */
  readonly enlaces = computed<Enlace[]>(() => {
    if (!this.autenticado()) return [];

    if (this.sesion.esArrendatario()) {
      return [
        { ruta: '/portal', etiqueta: 'Mi arriendo', icono: 'receipt_long' },
        { ruta: '/catalogo', etiqueta: 'Catálogo', icono: 'apartment' },
      ];
    }

    return [
      { ruta: '/panel', etiqueta: 'Panel', icono: 'dashboard' },
      { ruta: '/catalogo', etiqueta: 'Catálogo', icono: 'apartment' },
      { ruta: '/inmuebles', etiqueta: 'Inmuebles', icono: 'home_work' },
      { ruta: '/visitas', etiqueta: 'Visitas', icono: 'event' },
      { ruta: '/contratos', etiqueta: 'Contratos', icono: 'description' },
      { ruta: '/pagos', etiqueta: 'Pagos', icono: 'payments' },
      { ruta: '/catalogos', etiqueta: 'Catálogos', icono: 'folder_shared' },
      { ruta: '/consultas', etiqueta: 'Consultas', icono: 'query_stats' },
      { ruta: '/reportes', etiqueta: 'Reportes', icono: 'summarize' },
    ];
  });

  readonly iniciales = computed(() => {
    const nombres = this.usuario()?.nombres ?? '';
    return nombres
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? '')
      .join('');
  });

  alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  irAlInicio(): void {
    void this.router.navigate([this.autenticado() ? this.sesion.rutaInicial() : '/login']);
  }

  salir(): void {
    this.cerrarMenu();
    this.sesion.cerrar();
  }
}
