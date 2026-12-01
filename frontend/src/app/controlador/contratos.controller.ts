import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { ContratosService } from '../servicios/contratos.service';
import { GarantiasService, PagosService } from '../servicios/pagos.service';
import { ArrendatariosService } from '../servicios/personas.service';
import { InmueblesService } from '../servicios/inmuebles.service';
import { AvisosService } from '../nucleo/avisos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Arrendatario, Contrato, EstadoCuenta, Garantia, Inmueble } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class ContratosController {
  private readonly servicio = inject(ContratosService);
  private readonly pagosServicio = inject(PagosService);
  private readonly garantiasServicio = inject(GarantiasService);
  private readonly arrendatariosServicio = inject(ArrendatariosService);
  private readonly inmueblesServicio = inject(InmueblesService);
  private readonly avisos = inject(AvisosService);

  readonly lista = new ListaRemota<Contrato>((parametros) => this.servicio.listar(parametros));

  readonly arrendatarios = signal<Arrendatario[]>([]);
  /** Para crear contratos solo sirven los inmuebles con modalidad de alquiler. */
  readonly inmueblesAlquilables = signal<Inmueble[]>([]);

  readonly detalle = signal<Contrato | null>(null);
  readonly estadoCuenta = signal<EstadoCuenta | null>(null);
  readonly garantia = signal<Garantia | null>(null);
  readonly cargandoDetalle = signal(false);

  constructor() {
    this.lista.orden.set({ ordenarPor: 'fechaInicio', direccion: 'DESC' });
  }

  iniciar(): void {
    if (this.arrendatarios().length === 0) {
      this.arrendatariosServicio.catalogo().subscribe({ next: (datos) => this.arrendatarios.set(datos) });
    }
    if (this.inmueblesAlquilables().length === 0) {
      this.inmueblesServicio
        .listar({ limite: 100, ordenarPor: 'referencia', direccion: 'ASC' })
        .subscribe({
          next: (respuesta) =>
            this.inmueblesAlquilables.set(
              respuesta.datos.filter((i) => i.modalidad !== 'Venta' && i.disponibilidad !== 'Vendido'),
            ),
        });
    }
    this.lista.cargar();
  }

  crear(cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.servicio.crear(cuerpo).pipe(
      tap((contrato) => {
        this.avisos.exito(`Contrato ${contrato.codigo} creado con ${contrato.pagos?.length ?? 0} cuotas`);
        this.lista.refrescar();
      }),
    );
  }

  actualizar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.servicio.actualizar(id, cuerpo).pipe(
      tap((contrato) => {
        this.avisos.exito(`Contrato ${contrato.codigo} actualizado`);
        this.lista.refrescar();
      }),
    );
  }

  activar(id: number): void {
    this.servicio.activar(id).subscribe({
      next: (contrato) => {
        this.avisos.exito(`Contrato ${contrato.codigo} activado; el inmueble quedó alquilado`);
        this.lista.refrescar();
      },
    });
  }

  finalizar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.servicio.finalizar(id, cuerpo).pipe(
      tap((contrato) => {
        this.avisos.exito(`Contrato ${contrato.codigo} finalizado y garantía liquidada`);
        this.lista.refrescar();
      }),
    );
  }

  cancelar(id: number, motivo?: string): void {
    this.servicio.cancelar(id, motivo).subscribe({
      next: (contrato) => {
        this.avisos.exito(`Contrato ${contrato.codigo} cancelado`);
        this.lista.refrescar();
      },
    });
  }

  renovar(id: number, cuerpo: Record<string, unknown>): Observable<Contrato> {
    return this.servicio.renovar(id, cuerpo).pipe(
      tap((contrato) => {
        this.avisos.exito(`Renovación creada: ${contrato.codigo}`);
        this.lista.refrescar();
      }),
    );
  }

  archivar(id: number): void {
    this.servicio.archivar(id).subscribe({
      next: (r) => {
        this.avisos.exito(r.mensaje);
        this.lista.refrescar();
      },
    });
  }

  /** Detalle completo: contrato, estado de cuenta y garantía con movimientos. */
  cargarDetalle(id: number): void {
    this.cargandoDetalle.set(true);
    this.detalle.set(null);
    this.estadoCuenta.set(null);
    this.garantia.set(null);

    this.servicio.obtener(id).subscribe({
      next: (contrato) => {
        this.detalle.set(contrato);
        this.cargandoDetalle.set(false);
        if (contrato.garantia) {
          this.garantiasServicio.porContrato(id).subscribe({ next: (g) => this.garantia.set(g) });
        }
      },
      error: () => this.cargandoDetalle.set(false),
    });

    this.pagosServicio.estadoCuenta(id).subscribe({
      next: (estado) => this.estadoCuenta.set(estado),
      // Un contrato cancelado no tiene cuotas: no es un error que deba alarmar.
      error: () => this.estadoCuenta.set(null),
    });
  }

  registrarMovimientoGarantia(garantiaId: number, cuerpo: Record<string, unknown>, contratoId: number): void {
    this.garantiasServicio.registrarMovimiento(garantiaId, cuerpo).subscribe({
      next: () => {
        this.avisos.exito('Movimiento de garantía registrado');
        this.cargarDetalle(contratoId);
      },
    });
  }
}
