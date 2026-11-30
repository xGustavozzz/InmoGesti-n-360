import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Inmueble } from '../../entidades/inmueble';
import { Disponibilidad, DISPONIBILIDADES, Modalidad, MODALIDADES, TipoInmueble, TIPOS_INMUEBLE } from '../../entidades/tipos';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { TarjetaInmueble } from '../../components/tarjeta-inmueble/tarjeta-inmueble';

type Orden = '' | 'precioAsc' | 'precioDesc' | 'superficieAsc' | 'superficieDesc';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, RouterLink, TarjetaInmueble],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo {
  readonly tipos = TIPOS_INMUEBLE;
  readonly modalidades = MODALIDADES;
  readonly disponibilidades = DISPONIBILIDADES;

  vista: 'tarjetas' | 'tabla' = 'tarjetas';
  orden: Orden = '';
  paginaActual = 1;
  readonly porPagina = 6;

  filtros = {
    texto: '', ciudad: '',
    tipo: '' as TipoInmueble | '',
    modalidad: '' as Modalidad | '',
    disponibilidad: '' as Disponibilidad | '',
    precioMin: null as number | null, precioMax: null as number | null, superficieMin: null as number | null,
  };

  constructor(private readonly controlador: ControllerInmueble) {}

  ciudades(): string[] {
    return this.controlador.ciudadesDisponibles();
  }

  resultados(): Inmueble[] {
    const lista = [...this.controlador.filtrar(this.filtros)];
    switch (this.orden) {
      case 'precioAsc': lista.sort((a, b) => a.precioReferencia() - b.precioReferencia()); break;
      case 'precioDesc': lista.sort((a, b) => b.precioReferencia() - a.precioReferencia()); break;
      case 'superficieAsc': lista.sort((a, b) => a.superficieM2 - b.superficieM2); break;
      case 'superficieDesc': lista.sort((a, b) => b.superficieM2 - a.superficieM2); break;
    }
    return lista;
  }

  paginados(): Inmueble[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.resultados().slice(inicio, inicio + this.porPagina);
  }

  totalPaginas(): number {
    return Math.max(1, Math.ceil(this.resultados().length / this.porPagina));
  }

  irPagina(n: number): void {
    this.paginaActual = Math.min(Math.max(1, n), this.totalPaginas());
  }

  alCambiarFiltro(): void {
    this.paginaActual = 1;
  }

  limpiarFiltros(): void {
    this.filtros = {
      texto: '', ciudad: '', tipo: '', modalidad: '', disponibilidad: '',
      precioMin: null, precioMax: null, superficieMin: null,
    };
    this.orden = '';
    this.paginaActual = 1;
  }
}
