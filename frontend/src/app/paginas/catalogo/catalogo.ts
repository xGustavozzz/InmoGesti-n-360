import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';

import { CatalogoController, FiltrosCatalogo } from '../../controlador/catalogo.controller';
import { TarjetaInmueble } from '../../components/tarjeta-inmueble/tarjeta-inmueble';
import { DISPONIBILIDADES, MODALIDADES, TIPOS_INMUEBLE } from '../../modelos/tipos';

/** Opciones de ordenamiento ofrecidas al usuario (RF-03). */
const ORDENES = [
  { clave: 'referencia:ASC', etiqueta: 'Referencia (A-Z)' },
  { clave: 'precioAlquiler:ASC', etiqueta: 'Canon mensual: menor a mayor' },
  { clave: 'precioAlquiler:DESC', etiqueta: 'Canon mensual: mayor a menor' },
  { clave: 'precioVenta:ASC', etiqueta: 'Precio de venta: menor a mayor' },
  { clave: 'precioVenta:DESC', etiqueta: 'Precio de venta: mayor a menor' },
  { clave: 'superficieM2:DESC', etiqueta: 'Superficie: mayor a menor' },
  { clave: 'superficieM2:ASC', etiqueta: 'Superficie: menor a mayor' },
];

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatPaginatorModule, MatProgressBarModule, MatSelectModule, MatExpansionModule, TarjetaInmueble,
  ],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo implements OnInit {
  private readonly controlador = inject(CatalogoController);
  private readonly formularios = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly lista = this.controlador.lista;
  readonly oficinas = this.controlador.oficinas;

  readonly tipos = TIPOS_INMUEBLE;
  readonly modalidades = MODALIDADES;
  readonly disponibilidades = DISPONIBILIDADES;
  readonly ordenes = ORDENES;

  readonly filtros = this.formularios.group({
    buscar: [''],
    tipo: [''],
    modalidad: [''],
    disponibilidad: [''],
    ciudad: [''],
    zona: [''],
    precioMin: [null as number | null],
    precioMax: [null as number | null],
    superficieMin: [null as number | null],
    habitacionesMin: [null as number | null],
    oficinaId: [null as number | null],
  });

  readonly orden = this.formularios.nonNullable.control('referencia:ASC');

  ngOnInit(): void {
    this.controlador.iniciar();
  }

  aplicar(): void {
    const valores = this.filtros.getRawValue();
    const limpios: FiltrosCatalogo = {};

    for (const [clave, valor] of Object.entries(valores)) {
      if (valor === null || valor === '' || valor === undefined) continue;
      (limpios as Record<string, unknown>)[clave] = valor;
    }

    this.controlador.buscar(limpios);
  }

  limpiar(): void {
    this.filtros.reset({ buscar: '', tipo: '', modalidad: '', disponibilidad: '', ciudad: '', zona: '' });
    this.orden.setValue('referencia:ASC');
    this.controlador.limpiar();
  }

  cambiarOrden(): void {
    const [campo, direccion] = this.orden.value.split(':');
    this.controlador.ordenar(campo, direccion as 'ASC' | 'DESC');
  }

  paginar(evento: PageEvent): void {
    this.lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }

  abrir(id: number): void {
    void this.router.navigate(['/catalogo', id]);
  }
}
