import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { GarantiasService, PagosService } from '../servicios/pagos.service';
import { AvisosService } from '../nucleo/avisos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Garantia, Pago } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class PagosController {
  private readonly servicio = inject(PagosService);
  private readonly garantiasServicio = inject(GarantiasService);
  private readonly avisos = inject(AvisosService);

  readonly lista = new ListaRemota<Pago>((parametros) => this.servicio.listar(parametros));

  readonly garantias = signal<Garantia[]>([]);
  readonly resumenGarantias = signal<{
    garantias: number; totalRecibido: number; totalDescuentos: number;
    totalDevuelto: number; saldoEnCustodia: number;
  } | null>(null);

  constructor() {
    this.lista.orden.set({ ordenarPor: 'fechaVencimiento', direccion: 'DESC' });
  }

  iniciar(): void {
    this.lista.cargar();
  }

  registrar(id: number, cuerpo: Record<string, unknown>): Observable<Pago> {
    return this.servicio.registrar(id, cuerpo).pipe(
      tap((pago) => {
        const texto = pago.estado === 'Pagado'
          ? `Cuota ${pago.codigo} pagada en su totalidad`
          : `Abono registrado; queda un saldo de ${pago.saldo}`;
        this.avisos.exito(texto);
        this.lista.refrescar();
      }),
    );
  }

  /** Reclasifica como vencidas las cuotas pendientes cuya fecha ya pasó. */
  actualizarVencidas(): void {
    this.servicio.actualizarVencidas().subscribe({
      next: (r) => {
        this.avisos.informacion(
          r.actualizadas === 0
            ? 'No había cuotas pendientes por reclasificar'
            : `${r.actualizadas} cuota(s) pasaron a Vencido`,
        );
        this.lista.refrescar();
      },
    });
  }

  cargarGarantias(): void {
    this.garantiasServicio.listar().subscribe({ next: (datos) => this.garantias.set(datos) });
    this.garantiasServicio.resumen().subscribe({ next: (datos) => this.resumenGarantias.set(datos) });
  }

  registrarMovimiento(garantiaId: number, cuerpo: Record<string, unknown>): Observable<Garantia> {
    return this.garantiasServicio.registrarMovimiento(garantiaId, cuerpo).pipe(
      tap(() => {
        this.avisos.exito('Movimiento de garantía registrado');
        this.cargarGarantias();
      }),
    );
  }
}
