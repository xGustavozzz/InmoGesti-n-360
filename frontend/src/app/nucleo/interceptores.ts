import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { API } from './api';
import { SesionService } from './sesion.service';
import { AvisosService } from './avisos.service';

/** Adjunta el token a toda llamada a la API, salvo al propio login. */
export const interceptorToken: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(SesionService);
  const token = sesion.token;
  const esLogin = peticion.url.includes('/auth/login');

  if (!token || esLogin || !peticion.url.startsWith(API)) {
    return siguiente(peticion);
  }

  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

/**
 * Traduce los errores HTTP a un aviso legible. El 401 cierra la sesión porque
 * significa que el token caducó o la cuenta se desactivó.
 */
export const interceptorErrores: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(SesionService);
  const avisos = inject(AvisosService);

  return siguiente(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      // El login gestiona su propio error en el formulario.
      if (peticion.url.includes('/auth/login')) return throwError(() => error);

      if (error.status === 0) {
        avisos.error('No se pudo contactar con el servidor. Verifique que el backend esté en ejecución.');
      } else if (error.status === 401) {
        avisos.error('La sesión expiró. Vuelva a iniciar sesión.');
        sesion.cerrar();
      } else if (error.status === 403) {
        avisos.error('Su rol no tiene permiso para esta operación.');
      } else {
        avisos.error(mensajeDeError(error));
      }

      return throwError(() => error);
    }),
  );
};

/** El backend puede devolver `message` como texto o como lista de validaciones. */
function mensajeDeError(error: HttpErrorResponse): string {
  const cuerpo = error.error as { message?: string | string[] } | null;
  const mensaje = cuerpo?.message;
  if (Array.isArray(mensaje)) return mensaje.join(' · ');
  if (typeof mensaje === 'string') return mensaje;
  return `Error ${error.status}: ${error.statusText || 'no se pudo completar la operación'}`;
}
