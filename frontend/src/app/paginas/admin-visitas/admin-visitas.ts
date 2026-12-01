import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { VisitasController } from '../../controlador/visitas.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { Visita } from '../../modelos/modelos';
import { ESTADOS_VISITA, EstadoVisita, claseSello } from '../../modelos/tipos';
import { VisitaDialogo } from '../../components/visita-dialogo/visita-dialogo';
import { pedirConfirmacion } from '../../components/confirmar/confirmar';

@Component({
  selector: 'app-admin-visitas',
  standalone: true,
  imports: [ReactiveFormsModule, ...MATERIAL_TABLA],
  templateUrl: './admin-visitas.html',
  styleUrl: './admin-visitas.css',
})
export class AdminVisitas implements OnInit {
  private readonly controlador = inject(VisitasController);
  private readonly formularios = inject(FormBuilder);
  private readonly dialogo = inject(MatDialog);
  private readonly sesion = inject(SesionService);

  readonly lista = this.controlador.lista;
  readonly esAdministrador = this.sesion.esAdministrador;
  readonly estados = ESTADOS_VISITA;

  readonly columnas = ['fecha', 'hora', 'inmueble', 'cliente', 'estado', 'comentario', 'acciones'];

  readonly filtros = this.formularios.group({
    estado: [''],
    desde: [''],
    hasta: [''],
  });

  ngOnInit(): void {
    this.controlador.iniciar();
  }

  sello(valor: string): string {
    return claseSello(valor);
  }

  /** Solo las visitas programadas o reprogramadas admiten cambios de estado. */
  puedeCambiar(visita: Visita): boolean {
    return visita.estado === 'Programada' || visita.estado === 'Reprogramada';
  }

  aplicar(): void {
    const valores = this.filtros.getRawValue();
    const limpios: Record<string, unknown> = {};
    for (const [clave, valor] of Object.entries(valores)) {
      if (valor) limpios[clave] = valor;
    }
    this.lista.aplicarFiltros(limpios);
  }

  limpiar(): void {
    this.filtros.reset({ estado: '', desde: '', hasta: '' });
    this.lista.limpiarFiltros();
  }

  paginar(evento: PageEvent): void {
    this.lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }

  ordenar(evento: Sort): void {
    this.lista.ordenarPor(evento.active, evento.direction === '' ? '' : evento.direction.toUpperCase() as 'ASC' | 'DESC');
  }

  nueva(): void {
    this.dialogo.open(VisitaDialogo, { data: { visita: null }, width: '640px', maxWidth: '95vw', disableClose: true });
  }

  reprogramar(visita: Visita): void {
    this.dialogo.open(VisitaDialogo, { data: { visita }, width: '640px', maxWidth: '95vw', disableClose: true });
  }

  marcar(visita: Visita, estado: EstadoVisita): void {
    this.controlador.cambiarEstado(visita.id, estado);
  }

  cancelar(visita: Visita): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Cancelar visita',
      mensaje: 'La visita quedará como Cancelada y se conservará en el historial del inmueble y del cliente.',
      detalles: [
        `${visita.inmueble.referencia} · ${visita.fecha} a las ${visita.hora.slice(0, 5)}`,
        `Cliente: ${visita.cliente.nombres} ${visita.cliente.apellidos}`,
      ],
      confirmar: 'Cancelar visita',
      cancelar: 'Volver',
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.cancelar(visita.id, 'Cancelada desde el panel de gestión.');
    });
  }

  eliminar(visita: Visita): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Eliminar visita',
      mensaje:
        'Se borrará el registro de la visita. Las visitas ya realizadas no se pueden eliminar porque forman ' +
        'parte del historial comercial.',
      confirmar: 'Eliminar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminar(visita.id);
    });
  }
}
