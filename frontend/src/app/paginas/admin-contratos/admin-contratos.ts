import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { ContratosController } from '../../controlador/contratos.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { Contrato } from '../../modelos/modelos';
import { ESTADOS_CONTRATO, claseSello } from '../../modelos/tipos';
import { ContratoDialogo } from '../../components/contrato-dialogo/contrato-dialogo';
import { AccionContrato, ContratoAccionDialogo } from '../../components/contrato-accion-dialogo/contrato-accion-dialogo';
import { ContratoDetalleDialogo } from '../../components/contrato-detalle-dialogo/contrato-detalle-dialogo';
import { pedirConfirmacion } from '../../components/confirmar/confirmar';

@Component({
  selector: 'app-admin-contratos',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, MatCheckboxModule, ...MATERIAL_TABLA],
  templateUrl: './admin-contratos.html',
  styleUrl: './admin-contratos.css',
})
export class AdminContratos implements OnInit {
  private readonly controlador = inject(ContratosController);
  private readonly formularios = inject(FormBuilder);
  private readonly dialogo = inject(MatDialog);
  private readonly sesion = inject(SesionService);

  readonly lista = this.controlador.lista;
  readonly esAdministrador = this.sesion.esAdministrador;
  readonly estados = ESTADOS_CONTRATO;

  readonly columnas = ['codigo', 'inmueble', 'arrendatario', 'vigencia', 'canon', 'estado', 'oficina', 'acciones'];

  readonly filtros = this.formularios.group({
    buscar: [''],
    estado: [''],
    vencenEnDias: [null as number | null],
    conMora: [false],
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
    if (valores.buscar) limpios['buscar'] = valores.buscar;
    if (valores.estado) limpios['estado'] = valores.estado;
    if (valores.vencenEnDias) limpios['vencenEnDias'] = valores.vencenEnDias;
    if (valores.conMora) limpios['conMora'] = true;
    this.lista.aplicarFiltros(limpios);
  }

  limpiar(): void {
    this.filtros.reset({ buscar: '', estado: '', vencenEnDias: null, conMora: false });
    this.lista.limpiarFiltros();
  }

  paginar(evento: PageEvent): void {
    this.lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }

  ordenar(evento: Sort): void {
    this.lista.ordenarPor(evento.active, evento.direction === '' ? '' : evento.direction.toUpperCase() as 'ASC' | 'DESC');
  }

  nuevo(): void {
    this.dialogo.open(ContratoDialogo, {
      data: { contrato: null },
      width: '820px',
      maxWidth: '96vw',
      disableClose: true,
    });
  }

  editar(contrato: Contrato): void {
    this.dialogo.open(ContratoDialogo, {
      data: { contrato },
      width: '820px',
      maxWidth: '96vw',
      disableClose: true,
    });
  }

  detalle(contrato: Contrato): void {
    this.dialogo.open(ContratoDetalleDialogo, {
      data: { contratoId: contrato.id },
      width: '900px',
      maxWidth: '96vw',
    });
  }

  activar(contrato: Contrato): void {
    pedirConfirmacion(this.dialogo, {
      titulo: `Activar ${contrato.codigo}`,
      mensaje: 'El contrato pasará a Activo y el inmueble quedará marcado como Alquilado.',
      detalles: [
        `${contrato.inmueble.referencia} · ${contrato.fechaInicio} → ${contrato.fechaFin}`,
        `Arrendatario: ${contrato.arrendatario.nombres} ${contrato.arrendatario.apellidos}`,
      ],
      confirmar: 'Activar',
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.activar(contrato.id);
    });
  }

  accion(contrato: Contrato, accion: AccionContrato): void {
    this.dialogo.open(ContratoAccionDialogo, {
      data: { contrato, accion },
      width: '680px',
      maxWidth: '95vw',
      disableClose: true,
    });
  }

  cancelar(contrato: Contrato): void {
    pedirConfirmacion(this.dialogo, {
      titulo: `Cancelar ${contrato.codigo}`,
      mensaje:
        'Se anulará el contrato junto con sus cuotas y su garantía, y el inmueble volverá a estar disponible. ' +
        'Si ya registra cobros, el servidor rechazará la cancelación: en ese caso hay que finalizarlo.',
      confirmar: 'Cancelar contrato',
      cancelar: 'Volver',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.cancelar(contrato.id, 'Cancelado desde el panel de gestión.');
    });
  }

  archivar(contrato: Contrato): void {
    pedirConfirmacion(this.dialogo, {
      titulo: `Archivar ${contrato.codigo}`,
      mensaje:
        'El contrato se archiva con borrado lógico: deja de aparecer en los listados pero su información ' +
        'permanece en la base de datos. Un contrato con cobros registrados no se puede archivar.',
      confirmar: 'Archivar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.archivar(contrato.id);
    });
  }
}
