import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SesionService } from './sesion.service';
import { AvisosService } from './avisos.service';
import { RolUsuario } from '../modelos/tipos';

/** Exige sesión abierta; recuerda a dónde quería ir el usuario. */
export const guardiaSesion: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  if (sesion.autenticado()) return true;

  void router.navigate(['/login'], { queryParams: { volverA: estado.url } });
  return false;
};

/**
 * Restringe una ruta a ciertos roles. El guard es solo comodidad de navegación:
 * el permiso real lo vuelve a comprobar el backend en cada petición.
 */
export function guardiaRol(...roles: RolUsuario[]): CanActivateFn {
  return (_ruta, estado) => {
    const sesion = inject(SesionService);
    const router = inject(Router);
    const avisos = inject(AvisosService);

    if (!sesion.autenticado()) {
      void router.navigate(['/login'], { queryParams: { volverA: estado.url } });
      return false;
    }
    if (sesion.tieneRol(...roles)) return true;

    avisos.error('Esa sección no está disponible para su rol.');
    void router.navigate([sesion.rutaInicial()]);
    return false;
  };
}

/** Evita que un usuario con sesión abierta vuelva al login. */
export const guardiaInvitado: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  if (!sesion.autenticado()) return true;

  void router.navigate([sesion.rutaInicial()]);
  return false;
};
