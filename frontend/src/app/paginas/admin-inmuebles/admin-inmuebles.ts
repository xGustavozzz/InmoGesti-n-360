import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { InmueblesController } from '../../controlador/inmuebles.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { Inmueble } from '../../modelos/modelos';
import { DISPONIBILIDADES, Disponibilidad, MODALIDADES, TIPOS_INMUEBLE, claseSello } from '../../modelos/tipos';
import { InmuebleDialogo } from '../../components/inmueble-dialogo/inmueble-dialogo';
import { ImagenesDialogo } from '../../components/imagenes-dialogo/imagenes-dialogo';
import { pedirConfirmacion } from '../../components/confirmar/confirmar';

@Component({
  selector: 'app-admin-inmuebles',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, ...MATERIAL_TABLA],
  templateUrl: './admin-inmuebles.html',
  styleUrl: './admin-inmuebles.css',
})
export class AdminInmuebles implements OnInit {
  private readonly controlador = inject(InmueblesController);
  private readonly formularios = inject(FormBuilder);
  private readonly dialogo = inject(MatDialog);
  private readonly sesion = inject(SesionService);

  readonly lista = this.controlador.lista;
  readonly esAdministrador = this.sesion.esAdministrador;

  readonly tipos = TIPOS_INMUEBLE;
  readonly modalidades = MODALIDADES;
  readonly disponibilidades = DISPONIBILIDADES;

  readonly columnas = ['referencia', 'tipo', 'ubicacion', 'superficie', 'precios', 'disponibilidad', 'oficina', 'acciones'];

  readonly filtros = this.formularios.group({
    buscar: [''],
    tipo: [''],
    modalidad: [''],
    disponibilidad: [''],
  });

  ngOnInit(): void {
    this.controlador.iniciar();
  }

  sello(valor: string): string {
    return claseSello(valor);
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
    this.filtros.reset({ buscar: '', tipo: '', modalidad: '', disponibilidad: '' });
    this.lista.limpiarFiltros();
  }

  paginar(evento: PageEvent): void {
    this.lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }

  ordenar(evento: Sort): void {
    this.lista.ordenarPor(evento.active, evento.direction === '' ? '' : evento.direction.toUpperCase() as 'ASC' | 'DESC');
  }

  nuevo(): void {
    this.dialogo.open(InmuebleDialogo, {
      data: { inmueble: null },
      width: '860px',
      maxWidth: '96vw',
      disableClose: true,
    });
  }

  editar(inmueble: Inmueble): void {
    this.dialogo.open(InmuebleDialogo, {
      data: { inmueble },
      width: '860px',
      maxWidth: '96vw',
      disableClose: true,
    });
  }

  galeria(inmueble: Inmueble): void {
    this.dialogo.open(ImagenesDialogo, { data: { inmueble }, width: '780px', maxWidth: '96vw' });
  }

  cambiarDisponibilidad(inmueble: Inmueble, disponibilidad: Disponibilidad): void {
    if (inmueble.disponibilidad === disponibilidad) return;
    this.controlador.cambiarDisponibilidad(inmueble.id, disponibilidad);
  }

  /** Antes de eliminar se pide confirmación explícita (RF-04). */
  eliminar(inmueble: Inmueble): void {
    pedirConfirmacion(this.dialogo, {
      titulo: `Eliminar ${inmueble.referencia}`,
      mensaje:
        'Se eliminará el inmueble del catálogo. Si tiene contratos registrados el servidor rechazará la operación ' +
        'para preservar el historial.',
      detalles: [
        `${inmueble.tipo} de ${inmueble.superficieM2} m² en ${inmueble.zona}, ${inmueble.canton}`,
        `Propietario: ${inmueble.propietario.nombres} ${inmueble.propietario.apellidos}`,
      ],
      confirmar: 'Eliminar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminar(inmueble.id);
    });
  }
}
