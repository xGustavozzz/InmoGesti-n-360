import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PanelController } from '../../controlador/panel.controller';
import { TarjetaIndicador } from '../../components/tarjeta-indicador/tarjeta-indicador';
import { GraficoBarras } from '../../components/grafico-barras/grafico-barras';
import { GraficoDona } from '../../components/grafico-dona/grafico-dona';
import { GraficoLineas } from '../../components/grafico-lineas/grafico-lineas';
import { SesionService } from '../../nucleo/sesion.service';

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe, DecimalPipe, RouterLink,
    MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule,
    TarjetaIndicador, GraficoBarras, GraficoDona, GraficoLineas,
  ],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel implements OnInit {
  private readonly controlador = inject(PanelController);
  private readonly sesion = inject(SesionService);

  readonly indicadores = this.controlador.indicadores;
  readonly graficos = this.controlador.graficos;
  readonly porVencer = this.controlador.porVencer;
  readonly cargando = this.controlador.cargando;
  readonly generadoEn = this.controlador.generadoEn;
  readonly usuario = this.sesion.usuario;

  /** Barra de progreso de la cobranza del mes en curso. */
  readonly avanceCobranza = computed(() => this.indicadores()?.tasa_cobranza_mes ?? 0);

  ngOnInit(): void {
    this.controlador.cargar();
  }

  recargar(): void {
    this.controlador.cargar();
  }

  /** Días que restan hasta el fin del contrato, para pintar la urgencia. */
  diasRestantes(fechaFin: string): number {
    const fin = new Date(`${fechaFin}T00:00:00`).getTime();
    const hoy = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00').getTime();
    return Math.round((fin - hoy) / 86_400_000);
  }
}
