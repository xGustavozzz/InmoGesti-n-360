import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import {
  ArrendatariosService, ClientesService, OficinasService, PropietariosService,
} from '../servicios/personas.service';
import { UsuariosService } from '../servicios/usuarios.service';
import { AvisosService } from '../nucleo/avisos.service';
import { ListaRemota } from '../nucleo/lista-remota';
import { Arrendatario, Cliente, Contrato, Oficina, Propietario, Usuario } from '../modelos/modelos';

/**
 * Catálogos administrativos: oficinas, propietarios, clientes, arrendatarios y
 * usuarios. Comparten el mismo ciclo (listar, guardar, eliminar) así que viven
 * en un solo controlador con una lista remota por entidad.
 */
@Injectable({ providedIn: 'root' })
export class CatalogosController {
  private readonly oficinasServicio = inject(OficinasService);
  private readonly propietariosServicio = inject(PropietariosService);
  private readonly clientesServicio = inject(ClientesService);
  private readonly arrendatariosServicio = inject(ArrendatariosService);
  private readonly usuariosServicio = inject(UsuariosService);
  private readonly avisos = inject(AvisosService);

  readonly oficinas = new ListaRemota<Oficina>((p) => this.oficinasServicio.listar(p));
  readonly propietarios = new ListaRemota<Propietario>((p) => this.propietariosServicio.listar(p));
  readonly clientes = new ListaRemota<Cliente>((p) => this.clientesServicio.listar(p));
  readonly arrendatarios = new ListaRemota<Arrendatario>((p) => this.arrendatariosServicio.listar(p));

  /** Usuarios no está paginado en el backend: es una lista corta. */
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargandoUsuarios = signal(false);

  readonly historial = signal<Contrato[]>([]);
  readonly arrendatariosParaCuenta = signal<Arrendatario[]>([]);

  // --------------------------------------------------------- Oficinas

  guardarOficina(id: number | null, cuerpo: Record<string, unknown>): Observable<Oficina> {
    const peticion = id === null ? this.oficinasServicio.crear(cuerpo) : this.oficinasServicio.actualizar(id, cuerpo);
    return peticion.pipe(tap(() => this.tras('Oficina guardada', this.oficinas)));
  }

  eliminarOficina(id: number): void {
    this.oficinasServicio.eliminar(id).subscribe({
      next: (r) => this.tras(r.mensaje, this.oficinas),
    });
  }

  // ----------------------------------------------------- Propietarios

  guardarPropietario(id: number | null, cuerpo: Record<string, unknown>): Observable<Propietario> {
    const peticion = id === null
      ? this.propietariosServicio.crear(cuerpo)
      : this.propietariosServicio.actualizar(id, cuerpo);
    return peticion.pipe(tap(() => this.tras('Propietario guardado', this.propietarios)));
  }

  eliminarPropietario(id: number): void {
    this.propietariosServicio.eliminar(id).subscribe({
      next: (r) => this.tras(r.mensaje, this.propietarios),
    });
  }

  // --------------------------------------------------------- Clientes

  guardarCliente(id: number | null, cuerpo: Record<string, unknown>): Observable<Cliente> {
    const peticion = id === null ? this.clientesServicio.crear(cuerpo) : this.clientesServicio.actualizar(id, cuerpo);
    return peticion.pipe(tap(() => this.tras('Cliente guardado', this.clientes)));
  }

  eliminarCliente(id: number): void {
    this.clientesServicio.eliminar(id).subscribe({
      next: (r) => this.tras(r.mensaje, this.clientes),
    });
  }

  // ---------------------------------------------------- Arrendatarios

  guardarArrendatario(id: number | null, cuerpo: Record<string, unknown>): Observable<Arrendatario> {
    const peticion = id === null
      ? this.arrendatariosServicio.crear(cuerpo)
      : this.arrendatariosServicio.actualizar(id, cuerpo);
    return peticion.pipe(tap(() => this.tras('Arrendatario guardado', this.arrendatarios)));
  }

  eliminarArrendatario(id: number): void {
    this.arrendatariosServicio.eliminar(id).subscribe({
      next: (r) => this.tras(r.mensaje, this.arrendatarios),
    });
  }

  cargarHistorial(id: number): void {
    this.historial.set([]);
    this.arrendatariosServicio.historial(id).subscribe({ next: (datos) => this.historial.set(datos) });
  }

  // --------------------------------------------------------- Usuarios

  cargarUsuarios(): void {
    this.cargandoUsuarios.set(true);
    this.usuariosServicio.listar().subscribe({
      next: (datos) => {
        this.usuarios.set(datos);
        this.cargandoUsuarios.set(false);
      },
      error: () => this.cargandoUsuarios.set(false),
    });
  }

  /** Para vincular una cuenta con rol Arrendatario a su ficha. */
  cargarArrendatariosParaCuenta(): void {
    this.arrendatariosServicio.catalogo().subscribe({ next: (datos) => this.arrendatariosParaCuenta.set(datos) });
  }

  guardarUsuario(id: number | null, cuerpo: Record<string, unknown>): Observable<Usuario> {
    const peticion = id === null ? this.usuariosServicio.crear(cuerpo) : this.usuariosServicio.actualizar(id, cuerpo);
    return peticion.pipe(
      tap(() => {
        this.avisos.exito('Usuario guardado');
        this.cargarUsuarios();
      }),
    );
  }

  desactivarUsuario(id: number): void {
    this.usuariosServicio.desactivar(id).subscribe({
      next: (usuario) => {
        this.avisos.exito(`La cuenta ${usuario.email} quedó desactivada`);
        this.cargarUsuarios();
      },
    });
  }

  private tras(mensaje: string, lista: ListaRemota<unknown>): void {
    this.avisos.exito(mensaje);
    lista.refrescar();
  }
}
