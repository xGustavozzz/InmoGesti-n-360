import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ContratosController } from '../../controlador/contratos.controller';
import { ReportesService } from '../../servicios/reportes.service';
import { AvisosService } from '../../nucleo/avisos.service';
import { claseSello } from '../../modelos/tipos';

export interface DatosContratoDetalle {
  contratoId: number;
}

/** Ficha completa del contrato: condiciones, cuotas y garantía. */
@Component({
  selector: 'app-contrato-detalle-dialogo',
  standalone: true,
  imports: [
    CurrencyPipe, DecimalPipe, MatDialogModule, MatButtonModule, MatDividerModule,
    MatIconModule, MatProgressBarModule, MatTableModule, MatTabsModule, MatTooltipModule,
  ],
  templateUrl: './contrato-detalle-dialogo.html',
  styleUrl: './contrato-detalle-dialogo.css',
})
export class ContratoDetalleDialogo {
  private readonly controlador = inject(ContratosController);
  private readonly reportes = inject(ReportesService);
  private readonly avisos = inject(AvisosService);
  private readonly referencia = inject<MatDialogRef<ContratoDetalleDialogo>>(MatDialogRef);
  private readonly datos = inject<DatosContratoDetalle>(MAT_DIALOG_DATA);

  readonly contrato = this.controlador.detalle;
  readonly estadoCuenta = this.controlador.estadoCuenta;
  readonly garantia = this.controlador.garantia;
  readonly cargando = this.controlador.cargandoDetalle;
  readonly descargando = signal(false);

  readonly columnasPagos = ['codigo', 'periodo', 'vencimiento', 'valor', 'abono', 'saldo', 'estado'];
  readonly columnasMovimientos = ['tipo', 'fecha', 'valor', 'motivo'];

  constructor() {
    this.controlador.cargarDetalle(this.datos.contratoId);
  }

  sello(valor: string): string {
    return claseSello(valor);
  }

  /** Estado de cuenta en PDF, generado por el backend. */
  descargarEstadoCuenta(): void {
    this.descargando.set(true);
    this.reportes.descargar(`contrato/${this.datos.contratoId}.pdf`).subscribe({
      next: ({ blob }) => {
        this.descargando.set(false);
        this.reportes.abrir(blob);
        this.avisos.informacion('El estado de cuenta se abrió en una pestaña nueva.');
      },
      error: () => this.descargando.set(false),
    });
  }

  cerrar(): void {
    this.referencia.close();
  }
}
