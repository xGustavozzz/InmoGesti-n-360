import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { API } from './api';
import { RespuestaLogin, UsuarioAutenticado } from '../modelos/modelos';
import { RolUsuario } from '../modelos/tipos';

const CLAVE_TOKEN = 'inmogestion360.token';
const CLAVE_USUARIO = 'inmogestion360.usuario';

/**
 * Estado de la sesión. El token se guarda en localStorage solo para sobrevivir
 * a una recarga; la autorización real la decide siempre el backend.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(this.leer(CLAVE_TOKEN));
  private readonly _usuario = signal<UsuarioAutenticado | null>(this.leerUsuario());

  readonly usuario = this._usuario.asReadonly();
  readonly autenticado = computed(() => this._token() !== null);
  readonly rol = computed(() => this._usuario()?.rol ?? null);
  readonly esAdministrador = computed(() => this.rol() === 'Administrador');
  readonly esAgente = computed(() => this.rol() === 'Agente');
  readonly esArrendatario = computed(() => this.rol() === 'Arrendatario');
  /** Administrador y Agente comparten la mayor parte del back office. */
  readonly esPersonal = computed(() => this.esAdministrador() || this.esAgente());

  get token(): string | null {
    return this._token();
  }

  login(email: string, password: string): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(`${API}/auth/login`, { email, password }).pipe(
      tap((respuesta) => {
        this._token.set(respuesta.token);
        this._usuario.set(respuesta.usuario);
        this.escribir(CLAVE_TOKEN, respuesta.token);
        this.escribir(CLAVE_USUARIO, JSON.stringify(respuesta.usuario));
      }),
    );
  }

  /** Cierra la sesión local y lleva al login. */
  cerrar(volverA?: string): void {
    this._token.set(null);
    this._usuario.set(null);
    this.borrar(CLAVE_TOKEN);
    this.borrar(CLAVE_USUARIO);
    void this.router.navigate(['/login'], volverA ? { queryParams: { volverA } } : {});
  }

  tieneRol(...roles: RolUsuario[]): boolean {
    const actual = this.rol();
    return actual !== null && roles.includes(actual);
  }

  /** Ruta inicial según el rol: el arrendatario no ve el back office. */
  rutaInicial(): string {
    return this.esArrendatario() ? '/portal' : '/panel';
  }

  // El acceso a localStorage se envuelve porque puede fallar en modo privado.
  private leer(clave: string): string | null {
    try {
      return localStorage.getItem(clave);
    } catch {
      return null;
    }
  }

  private leerUsuario(): UsuarioAutenticado | null {
    const crudo = this.leer(CLAVE_USUARIO);
    if (!crudo) return null;
    try {
      return JSON.parse(crudo) as UsuarioAutenticado;
    } catch {
      return null;
    }
  }

  private escribir(clave: string, valor: string): void {
    try {
      localStorage.setItem(clave, valor);
    } catch {
      /* sesión solo en memoria */
    }
  }

  private borrar(clave: string): void {
    try {
      localStorage.removeItem(clave);
    } catch {
      /* nada que limpiar */
    }
  }
}
