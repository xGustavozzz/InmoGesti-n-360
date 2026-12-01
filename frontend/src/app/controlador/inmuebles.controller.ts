import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { InmueblesService } from '../servicios/inmuebles.service';
import { OficinasService, PropietariosService } from '../servicios/personas.service';
import { AvisosService } from '../nucleo/avisos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { ImagenInmueble, Inmueble, Oficina, Propietario } from '../modelos/modelos';
import { Disponibilidad } from '../modelos/tipos';

@Injectable({ providedIn: 'root' })
export class InmueblesController {
  private readonly servicio = inject(InmueblesService);
  private readonly propietariosServicio = inject(PropietariosService);
  private readonly oficinasServicio = inject(OficinasService);
  private readonly avisos = inject(AvisosService);

  readonly lista = new ListaRemota<Inmueble>((parametros) => this.servicio.listar(parametros));

  readonly propietarios = signal<Propietario[]>([]);
  readonly oficinas = signal<Oficina[]>([]);
  readonly imagenes = signal<ImagenInmueble[]>([]);
  readonly subiendo = signal(false);

  iniciar(): void {
    this.cargarReferencias();
    this.lista.cargar();
  }

  /** Catálogos para los selectores del formulario. */
  cargarReferencias(): void {
    if (this.propietarios().length === 0) {
      this.propietariosServicio.catalogo().subscribe({ next: (datos) => this.propietarios.set(datos) });
    }
    if (this.oficinas().length === 0) {
      this.oficinasServicio.catalogo().subscribe({ next: (datos) => this.oficinas.set(datos) });
    }
  }

  guardar(id: number | null, cuerpo: Record<string, unknown>): Observable<Inmueble> {
    const peticion = id === null ? this.servicio.crear(cuerpo) : this.servicio.actualizar(id, cuerpo);
    return peticion.pipe(
      tap((inmueble) => {
        this.avisos.exito(id === null ? `Inmueble ${inmueble.referencia} registrado` : `Inmueble ${inmueble.referencia} actualizado`);
        this.lista.refrescar();
      }),
    );
  }

  cambiarDisponibilidad(id: number, disponibilidad: Disponibilidad): void {
    this.servicio.cambiarDisponibilidad(id, disponibilidad).subscribe({
      next: (inmueble) => {
        this.avisos.exito(`${inmueble.referencia} pasó a ${inmueble.disponibilidad}`);
        this.lista.refrescar();
      },
    });
  }

  eliminar(id: number): void {
    this.servicio.eliminar(id).subscribe({
      next: (respuesta) => {
        this.avisos.exito(respuesta.mensaje);
        this.lista.refrescar();
      },
    });
  }

  // ----------------------------------------------------------- Imágenes

  cargarImagenes(inmuebleId: number): void {
    this.servicio.imagenes(inmuebleId).subscribe({ next: (datos) => this.imagenes.set(datos) });
  }

  subirImagen(inmuebleId: number, archivo: File): void {
    this.subiendo.set(true);
    this.servicio.subirImagen(inmuebleId, archivo).subscribe({
      next: () => {
        this.subiendo.set(false);
        this.avisos.exito('Imagen subida');
        this.cargarImagenes(inmuebleId);
        this.lista.refrescar();
      },
      error: () => this.subiendo.set(false),
    });
  }

  marcarPrincipal(inmuebleId: number, imagenId: number): void {
    this.servicio.marcarPrincipal(imagenId).subscribe({
      next: () => {
        this.avisos.exito('Fotografía principal actualizada');
        this.cargarImagenes(inmuebleId);
        this.lista.refrescar();
      },
    });
  }

  eliminarImagen(inmuebleId: number, imagenId: number): void {
    this.servicio.eliminarImagen(imagenId).subscribe({
      next: () => {
        this.avisos.exito('Imagen eliminada');
        this.cargarImagenes(inmuebleId);
        this.lista.refrescar();
      },
    });
  }
}
