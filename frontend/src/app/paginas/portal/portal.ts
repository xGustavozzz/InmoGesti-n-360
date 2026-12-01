import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { PortalController } from '../../controlador/portal.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { TarjetaIndicador } from '../../components/tarjeta-indicador/tarjeta-indicador';
import { claseSello } from '../../modelos/tipos';

/** Portal del arrendatario: sus contratos y sus cuotas, nada más. */
@Component({
  selector: 'app-portal',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, TarjetaIndicador, ...MATERIAL_TABLA],
  templateUrl: './portal.html',
  styleUrl: './portal.css',
})
export class Portal implements OnInit {
  private readonly controlador = inject(PortalController);
  private readonly sesion = inject(SesionService);

  readonly contratos = this.controlador.contratos;
  readonly pagos = this.controlador.pagos;
  readonly totalPorPagar = this.controlador.totalPorPagar;
  readonly cuotasVencidas = this.controlador.cuotasVencidas;
  readonly usuario = this.sesion.usuario;

  readonly columnasContratos = ['codigo', 'inmueble', 'vigencia', 'canon', 'estado'];
  readonly columnasPagos = ['codigo', 'periodo', 'vencimiento', 'valor', 'abono', 'saldo', 'estado'];

  ngOnInit(): void {
    this.controlador.iniciar();
  }

  sello(valor: string): string {
    return claseSello(valor);
  }

  /** Marca las cuotas cuyo plazo ya pasó y siguen con saldo. */
  estaVencida(fechaVencimiento: string, saldo: number): boolean {
    return saldo > 0 && fechaVencimiento < new Date().toISOString().slice(0, 10);
  }

  paginarPagos(evento: PageEvent): void {
    this.pagos.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }
}
