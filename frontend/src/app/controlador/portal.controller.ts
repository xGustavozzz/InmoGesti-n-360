import { Injectable, computed, inject } from '@angular/core';

import { ContratosService } from '../servicios/contratos.service';
import { PagosService } from '../servicios/pagos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Contrato, Pago } from '../modelos/modelos';

/**
 * Portal del arrendatario. Usa los endpoints `mis-contratos` y `mis-pagos`:
 * el filtro por su ficha lo aplica el backend a partir del token, no el
 * cliente, de modo que no puede consultar datos de otra persona.
 */
@Injectable({ providedIn: 'root' })
export class PortalController {
  private readonly contratosServicio = inject(ContratosService);
  private readonly pagosServicio = inject(PagosService);

  readonly contratos = new ListaRemota<Contrato>((p) => this.contratosServicio.misContratos(p));
  readonly pagos = new ListaRemota<Pago>((p) => this.pagosServicio.misPagos(p));

  readonly totalPorPagar = computed(() =>
    this.pagos.filas().reduce((suma, pago) => suma + pago.saldo, 0),
  );

  readonly cuotasVencidas = computed(() => {
    const hoy = new Date().toISOString().slice(0, 10);
    return this.pagos.filas().filter((p) => p.saldo > 0 && p.fechaVencimiento < hoy).length;
  });

  constructor() {
    this.contratos.orden.set({ ordenarPor: 'fechaInicio', direccion: 'DESC' });
    this.pagos.orden.set({ ordenarPor: 'fechaVencimiento', direccion: 'DESC' });
    this.pagos.limite.set(25);
  }

  iniciar(): void {
    this.contratos.cargar();
    this.pagos.cargar();
  }
}
