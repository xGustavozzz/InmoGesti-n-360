import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ConsultasController, DefinicionConsulta } from '../../controlador/consultas.controller';
import { InmueblesService } from '../../servicios/inmuebles.service';
import { Inmueble } from '../../modelos/modelos';

/**
 * Pantalla de demostración de los diez casos de consulta obligatorios.
 * Cada consulta declara sus columnas y sus parámetros, así que la tabla se
 * arma a partir de la definición en lugar de repetir diez plantillas.
 */
@Component({
  selector: 'app-consultas',
  standalone: true,
  imports: [
    DecimalPipe, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatProgressBarModule, MatSelectModule, MatTableModule, MatTooltipModule,
  ],
  templateUrl: './consultas.html',
  styleUrl: './consultas.css',
})
export class Consultas implements OnInit {
  private readonly controlador = inject(ConsultasController);
  private readonly inmueblesServicio = inject(InmueblesService);
  private readonly formularios = inject(FormBuilder);

  readonly definiciones = this.controlador.definiciones;
  readonly resultado = this.controlador.resultado;
  readonly activa = this.controlador.activa;
  readonly cargando = this.controlador.cargando;

  readonly inmuebles = signal<Inmueble[]>([]);
  readonly anioActual = new Date().getFullYear();

  readonly parametros = this.formularios.group({
    ciudad: [''],
    precioMin: [null as number | null],
    precioMax: [null as number | null],
    dias: [30],
    desde: [`${this.anioActual}-01-01`],
    hasta: [new Date().toISOString().slice(0, 10)],
    inmuebleId: [null as number | null],
  });

  ngOnInit(): void {
    this.inmueblesServicio
      .listar({ limite: 100, ordenarPor: 'referencia', direccion: 'ASC' })
      .subscribe({ next: (respuesta) => this.inmuebles.set(respuesta.datos) });

    // Se abre con la primera consulta ya ejecutada, para que no quede vacío.
    this.ejecutar(this.definiciones[0]);
  }

  pide(definicion: DefinicionConsulta, parametro: string): boolean {
    return definicion.parametros?.includes(parametro as never) ?? false;
  }

  ejecutar(definicion: DefinicionConsulta): void {
    const valores = this.parametros.getRawValue();
    this.controlador.ejecutar(definicion, {
      ciudad: valores.ciudad || undefined,
      precioMin: valores.precioMin ?? undefined,
      precioMax: valores.precioMax ?? undefined,
      dias: valores.dias ?? 30,
      desde: valores.desde || undefined,
      hasta: valores.hasta || undefined,
      inmuebleId: valores.inmuebleId ?? this.inmuebles()[0]?.id ?? 1,
    });
  }

  reejecutar(): void {
    const definicion = this.activa();
    if (definicion) this.ejecutar(definicion);
  }

  /** Columnas que la tabla de resultados debe pintar. */
  columnas(definicion: DefinicionConsulta): string[] {
    return definicion.columnas.map((columna) => columna.campo);
  }

  valor(fila: Record<string, string | number | null>, campo: string): string | number {
    const dato = fila[campo];
    return dato === null || dato === undefined ? '—' : dato;
  }

  esDinero(definicion: DefinicionConsulta, campo: string): boolean {
    return definicion.columnas.find((columna) => columna.campo === campo)?.dinero ?? false;
  }
}
