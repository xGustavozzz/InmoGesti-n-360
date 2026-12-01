import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { SesionService } from './sesion.service';
import { API } from './api';

/** El servicio decide qué ve cada rol en el cliente; el backend lo vuelve a comprobar. */
describe('SesionService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      // `cerrar()` navega al login: la ruta debe existir para que no quede una promesa rechazada.
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  it('arranca sin sesión cuando no hay nada guardado', () => {
    const sesion = TestBed.inject(SesionService);
    expect(sesion.autenticado()).toBe(false);
    expect(sesion.rol()).toBeNull();
  });

  it('guarda el token y el usuario tras un login correcto', () => {
    const sesion = TestBed.inject(SesionService);
    const http = TestBed.inject(HttpTestingController);

    let completado = false;
    sesion.login('admin@inmogestion360.ec', 'Inmo.2026').subscribe(() => (completado = true));

    const peticion = http.expectOne(`${API}/auth/login`);
    expect(peticion.request.method).toBe('POST');
    peticion.flush({
      token: 'token-de-prueba',
      usuario: { id: 1, email: 'admin@inmogestion360.ec', nombres: 'Gustavo Merchán', rol: 'Administrador', arrendatarioId: null },
    });

    expect(completado).toBe(true);
    expect(sesion.autenticado()).toBe(true);
    expect(sesion.esAdministrador()).toBe(true);
    expect(sesion.esPersonal()).toBe(true);
    expect(sesion.rutaInicial()).toBe('/panel');
    expect(localStorage.getItem('inmogestion360.token')).toBe('token-de-prueba');

    http.verify();
  });

  it('lleva al arrendatario a su portal y no le da acceso al back office', () => {
    localStorage.setItem('inmogestion360.token', 'token-arrendatario');
    localStorage.setItem(
      'inmogestion360.usuario',
      JSON.stringify({ id: 4, email: 'andrea.mendoza@correo.com', nombres: 'Andrea Mendoza', rol: 'Arrendatario', arrendatarioId: 1 }),
    );

    const sesion = TestBed.inject(SesionService);
    expect(sesion.autenticado()).toBe(true);
    expect(sesion.esArrendatario()).toBe(true);
    expect(sesion.esPersonal()).toBe(false);
    expect(sesion.rutaInicial()).toBe('/portal');
    expect(sesion.tieneRol('Administrador', 'Agente')).toBe(false);
  });

  it('limpia el almacenamiento al cerrar sesión', () => {
    localStorage.setItem('inmogestion360.token', 'token-viejo');
    const sesion = TestBed.inject(SesionService);

    sesion.cerrar();

    expect(sesion.autenticado()).toBe(false);
    expect(localStorage.getItem('inmogestion360.token')).toBeNull();
  });
});
