import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { PagosController } from '../../controlador/pagos.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { Garantia, Pago } from '../../modelos/modelos';
import { ESTADOS_PAGO, claseSello } from '../../modelos/tipos';
import { PagoDialogo } from '../../components/pago-dialogo/pago-dialogo';
import { GarantiaDialogo } from '../../components/garantia-dialogo/garantia-dialogo';
import { pedirConfirmacion } from '../../components/confirmar/confirmar';
import { TarjetaIndicador } from '../../components/tarjeta-indicador/tarjeta-indicador';

@Component({
  selector: 'app-admin-pagos',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, MatCheckboxModule, MatTabsModule, TarjetaIndicador, ...MATERIAL_TABLA],
  templateUrl: './admin-pagos.html',
  styleUrl: './admin-pagos.css',
})
export class AdminPagos implements OnInit {
  private readonly controlador = inject(PagosController);
  private readonly formularios = inject(FormBuilder);
  private readonly dialogo = inject(MatDialog);
  private readonly sesion = inject(SesionService);

  readonly lista = this.controlador.lista;
  readonly garantias = this.controlador.garantias;
  readonly resumenGarantias = this.controlador.resumenGarantias;
  readonly esAdministrador = this.sesion.esAdministrador;
  readonly estados = ESTADOS_PAGO;

  readonly columnas = ['codigo', 'contrato', 'arrendatario', 'periodo', 'vencimiento', 'valores', 'estado', 'acciones'];
  readonly columnasGarantias = ['contrato', 'inmueble', 'recibido', 'descuentos', 'devuelto', 'custodia', 'acciones'];

  readonly filtros = this.formularios.group({
    buscar: [''],
    estado: [''],
    periodo: [''],
    soloMora: [false],
  });

  ngOnInit(): void {
    this.controlador.iniciar();
    this.controlador.cargarGarantias();
  }

  sello(valor: string): string {
    return claseSello(valor);
  }

  aplicar(): void {
    const valores = this.filtros.getRawValue();
    const limpios: Record<string, unknown> = {};
    if (valores.buscar) limpios['buscar'] = valores.buscar;
    if (valores.estado) limpios['estado'] = valores.estado;
    if (valores.periodo) limpios['periodo'] = valores.periodo;
    if (valores.soloMora) limpios['soloMora'] = true;
    this.lista.aplicarFiltros(limpios);
  }

  limpiar(): void {
    this.filtros.reset({ buscar: '', estado: '', periodo: '', soloMora: false });
    this.lista.limpiarFiltros();
  }

  paginar(evento: PageEvent): void {
    this.lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }

  ordenar(evento: Sort): void {
    this.lista.ordenarPor(evento.active, evento.direction === '' ? '' : evento.direction.toUpperCase() as 'ASC' | 'DESC');
  }

  registrar(pago: Pago): void {
    this.dialogo.open(PagoDialogo, { data: { pago }, width: '660px', maxWidth: '95vw', disableClose: true });
  }

  verGarantia(garantia: Garantia): void {
    this.dialogo.open(GarantiaDialogo, { data: { garantia }, width: '720px', maxWidth: '95vw' });
  }

  /** Reclasifica las cuotas pendientes cuyo vencimiento ya pasó. */
  actualizarVencidas(): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Actualizar cuotas vencidas',
      mensaje:
        'Las cuotas que sigan en estado Pendiente pese a que su fecha de vencimiento ya pasó se marcarán ' +
        'como Vencido. No se modifica ningún valor cobrado.',
      confirmar: 'Actualizar',
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.actualizarVencidas();
    });
  }
}
