import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { VisitasService } from '../servicios/visitas.service';
import { ClientesService } from '../servicios/personas.service';
import { InmueblesService } from '../servicios/inmuebles.service';
import { AvisosService } from '../nucleo/avisos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Cliente, Inmueble, Visita } from '../modelos/modelos';
import { EstadoVisita } from '../modelos/tipos';

@Injectable({ providedIn: 'root' })
export class VisitasController {
  private readonly servicio = inject(VisitasService);
  private readonly clientesServicio = inject(ClientesService);
  private readonly inmueblesServicio = inject(InmueblesService);
  private readonly avisos = inject(AvisosService);

  readonly lista = new ListaRemota<Visita>((parametros) => this.servicio.listar(parametros));

  readonly clientes = signal<Cliente[]>([]);
  /** Solo los inmuebles ofertables: no se agendan visitas a vendidos ni alquilados. */
  readonly inmueblesOfertables = signal<Inmueble[]>([]);

  constructor() {
    this.lista.orden.set({ ordenarPor: 'fecha', direccion: 'DESC' });
  }

  iniciar(): void {
    if (this.clientes().length === 0) {
      this.clientesServicio.catalogo().subscribe({ next: (datos) => this.clientes.set(datos) });
    }
    if (this.inmueblesOfertables().length === 0) {
      this.inmueblesServicio
        .listar({ limite: 100, ordenarPor: 'referencia', direccion: 'ASC' })
        .subscribe({
          next: (respuesta) =>
            this.inmueblesOfertables.set(
              respuesta.datos.filter((i) => i.disponibilidad !== 'Vendido' && i.disponibilidad !== 'Alquilado'),
            ),
        });
    }
    this.lista.cargar();
  }

  guardar(id: number | null, cuerpo: Record<string, unknown>): Observable<Visita> {
    const peticion = id === null ? this.servicio.crear(cuerpo) : this.servicio.actualizar(id, cuerpo);
    return peticion.pipe(
      tap(() => {
        this.avisos.exito(id === null ? 'Visita agendada' : 'Visita actualizada');
        this.lista.refrescar();
      }),
    );
  }

  cambiarEstado(id: number, estado: EstadoVisita): void {
    this.servicio.actualizar(id, { estado }).subscribe({
      next: (visita) => {
        this.avisos.exito(`La visita quedó como ${visita.estado}`);
        this.lista.refrescar();
      },
    });
  }

  cancelar(id: number, motivo?: string): void {
    this.servicio.cancelar(id, motivo).subscribe({
      next: () => {
        this.avisos.exito('Visita cancelada');
        this.lista.refrescar();
      },
    });
  }

  eliminar(id: number): void {
    this.servicio.eliminar(id).subscribe({
      next: (r) => {
        this.avisos.exito(r.mensaje);
        this.lista.refrescar();
      },
    });
  }
}
