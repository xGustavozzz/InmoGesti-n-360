import { Routes } from '@angular/router';

import { guardiaInvitado, guardiaRol, guardiaSesion } from './nucleo/guardias';

/**
 * El acceso se restringe por rol: el personal (Administrador y Agente) usa el
 * back office, el arrendatario solo ve su portal. Los guards son comodidad de
 * navegación; el permiso efectivo lo vuelve a comprobar el backend.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'panel', pathMatch: 'full' },

  {
    path: 'login',
    title: 'Iniciar sesión · InmoGestión 360',
    canActivate: [guardiaInvitado],
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login),
  },

  {
    path: 'panel',
    title: 'Panel · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/panel/panel').then((m) => m.Panel),
  },
  {
    path: 'catalogo',
    title: 'Catálogo · InmoGestión 360',
    canActivate: [guardiaSesion],
    loadComponent: () => import('./paginas/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'catalogo/:id',
    title: 'Detalle del inmueble · InmoGestión 360',
    canActivate: [guardiaSesion],
    loadComponent: () => import('./paginas/catalogo-detalle/catalogo-detalle').then((m) => m.CatalogoDetalle),
  },

  {
    path: 'inmuebles',
    title: 'Inmuebles · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/admin-inmuebles/admin-inmuebles').then((m) => m.AdminInmuebles),
  },
  {
    path: 'visitas',
    title: 'Visitas · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/admin-visitas/admin-visitas').then((m) => m.AdminVisitas),
  },
  {
    path: 'contratos',
    title: 'Contratos · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/admin-contratos/admin-contratos').then((m) => m.AdminContratos),
  },
  {
    path: 'pagos',
    title: 'Pagos y garantías · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/admin-pagos/admin-pagos').then((m) => m.AdminPagos),
  },
  {
    path: 'catalogos',
    title: 'Catálogos · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/admin-catalogos/admin-catalogos').then((m) => m.AdminCatalogos),
  },
  {
    path: 'consultas',
    title: 'Consultas · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/consultas/consultas').then((m) => m.Consultas),
  },
  {
    path: 'reportes',
    title: 'Reportes · InmoGestión 360',
    canActivate: [guardiaRol('Administrador', 'Agente')],
    loadComponent: () => import('./paginas/reportes/reportes').then((m) => m.Reportes),
  },

  {
    path: 'portal',
    title: 'Mi arriendo · InmoGestión 360',
    canActivate: [guardiaRol('Arrendatario')],
    loadComponent: () => import('./paginas/portal/portal').then((m) => m.Portal),
  },

  {
    path: '**',
    title: 'Página no encontrada · InmoGestión 360',
    loadComponent: () => import('./paginas/no-encontrado/no-encontrado').then((m) => m.NoEncontrado),
  },
];
