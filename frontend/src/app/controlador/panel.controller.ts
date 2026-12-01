import { Injectable, inject, signal } from '@angular/core';

import { PanelService } from '../servicios/panel.service';
import { ContratosService } from '../servicios/contratos.service';
import { Contrato, Graficos, Indicadores } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class PanelController {
  private readonly servicio = inject(PanelService);
  private readonly contratosServicio = inject(ContratosService);

  readonly indicadores = signal<Indicadores | null>(null);
  readonly graficos = signal<Graficos | null>(null);
  readonly porVencer = signal<Contrato[]>([]);
  readonly cargando = signal(false);
  readonly generadoEn = signal<string | null>(null);

  /**
   * Los indicadores se piden siempre al entrar: deben reflejar los cambios
   * hechos en el resto de la aplicación (RF-08 de la fase 1, RF-23 ahora).
   */
  cargar(): void {
    this.cargando.set(true);
    this.servicio.resumen().subscribe({
      next: (resumen) => {
        this.indicadores.set(resumen.indicadores);
        this.graficos.set(resumen.graficos);
        this.generadoEn.set(resumen.generadoEn);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });

    this.contratosServicio.proximosAVencer(30).subscribe({ next: (datos) => this.porVencer.set(datos) });
  }
}
