import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { ReportesService } from '../../servicios/reportes.service';
import { InmueblesService } from '../../servicios/inmuebles.service';
import { ContratosService } from '../../servicios/contratos.service';
import { AvisosService } from '../../nucleo/avisos.service';
import { Contrato, Inmueble } from '../../modelos/modelos';

interface Reporte {
  clave: string;
  titulo: string;
  descripcion: string;
  formato: 'Excel' | 'PDF';
  icono: string;
  /** Qué debe elegir el usuario antes de descargarlo. */
  requiere?: 'rango' | 'inmueble' | 'contrato';
}

const REPORTES: Reporte[] = [
  {
    clave: 'cartera.xlsx', titulo: 'Cartera de contratos', formato: 'Excel', icono: 'table_view',
    descripcion: 'Todos los contratos con su inmueble, arrendatario, oficina, estado y la cobranza acumulada.',
  },
  {
    clave: 'inmuebles.xlsx', titulo: 'Catálogo de inmuebles', formato: 'Excel', icono: 'home_work',
    descripcion: 'Inventario completo con ubicación, características, precios, propietario y oficina responsable.',
  },
  {
    clave: 'mora.xlsx', titulo: 'Cuotas en mora', formato: 'Excel', icono: 'running_with_errors',
    descripcion: 'Cuotas con saldo cuyo vencimiento ya pasó, con los días de atraso y el teléfono de contacto.',
  },
  {
    clave: 'ingresos.xlsx', titulo: 'Ingresos por período', formato: 'Excel', icono: 'trending_up',
    descripcion: 'Facturado frente a cobrado mes a mes, con el porcentaje de cobranza de cada período.',
    requiere: 'rango',
  },
  {
    clave: 'resumen-gerencial.pdf', titulo: 'Resumen gerencial', formato: 'PDF', icono: 'summarize',
    descripcion: 'Indicadores de cartera y cobranza, distribución por ciudad y oficina, vencimientos y mora.',
  },
  {
    clave: 'inmueble', titulo: 'Ficha de un inmueble', formato: 'PDF', icono: 'description',
    descripcion: 'Ficha imprimible con datos generales, características, propietario, oficinas, visitas y contratos.',
    requiere: 'inmueble',
  },
  {
    clave: 'contrato', titulo: 'Estado de cuenta de un contrato', formato: 'PDF', icono: 'receipt_long',
    descripcion: 'Condiciones del contrato, resumen económico y detalle de todas sus cuotas.',
    requiere: 'contrato',
  },
];

/** Descarga de los reportes que genera el backend (Excel y PDF). */
@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatProgressBarModule, MatSelectModule,
  ],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes {
  private readonly servicio = inject(ReportesService);
  private readonly inmueblesServicio = inject(InmueblesService);
  private readonly contratosServicio = inject(ContratosService);
  private readonly avisos = inject(AvisosService);
  private readonly formularios = inject(FormBuilder);

  readonly reportes = REPORTES;
  readonly inmuebles = signal<Inmueble[]>([]);
  readonly contratos = signal<Contrato[]>([]);
  readonly generando = signal<string | null>(null);

  readonly anioActual = new Date().getFullYear();

  readonly opciones = this.formularios.group({
    desde: [`${this.anioActual}-01-01`],
    hasta: [new Date().toISOString().slice(0, 10)],
    inmuebleId: [null as number | null],
    contratoId: [null as number | null],
  });

  constructor() {
    this.inmueblesServicio
      .listar({ limite: 100, ordenarPor: 'referencia', direccion: 'ASC' })
      .subscribe({ next: (r) => this.inmuebles.set(r.datos) });

    this.contratosServicio
      .listar({ limite: 100, ordenarPor: 'codigo', direccion: 'ASC' })
      .subscribe({ next: (r) => this.contratos.set(r.datos) });
  }

  /** Falta algún parámetro obligatorio para ese reporte. */
  faltaParametro(reporte: Reporte): boolean {
    const valores = this.opciones.getRawValue();
    if (reporte.requiere === 'inmueble') return valores.inmuebleId === null;
    if (reporte.requiere === 'contrato') return valores.contratoId === null;
    return false;
  }

  descargar(reporte: Reporte, abrirEnPestana = false): void {
    if (this.faltaParametro(reporte)) {
      this.avisos.error('Elija primero el inmueble o el contrato del reporte.');
      return;
    }

    const valores = this.opciones.getRawValue();
    const ruta =
      reporte.clave === 'inmueble' ? `inmueble/${valores.inmuebleId}.pdf`
        : reporte.clave === 'contrato' ? `contrato/${valores.contratoId}.pdf`
          : reporte.clave;
    const filtros = reporte.requiere === 'rango' ? { desde: valores.desde, hasta: valores.hasta } : {};

    this.generando.set(reporte.clave);
    this.servicio.descargar(ruta, filtros).subscribe({
      next: ({ blob, nombre }) => {
        this.generando.set(null);
        if (abrirEnPestana) {
          this.servicio.abrir(blob);
          this.avisos.informacion('El reporte se abrió en una pestaña nueva.');
        } else {
          this.servicio.guardar(blob, nombre);
          this.avisos.exito(`Se descargó ${nombre}`);
        }
      },
      error: () => this.generando.set(null),
    });
  }
}
