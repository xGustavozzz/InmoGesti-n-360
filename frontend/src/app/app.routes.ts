import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () => import('./paginas/dashboard/dashboard').then((m) => m.Dashboard) },
  { path: 'catalogo', loadComponent: () => import('./paginas/catalogo/catalogo').then((m) => m.Catalogo) },
  { path: 'catalogo/:id', loadComponent: () => import('./paginas/catalogo-detalle/catalogo-detalle').then((m) => m.CatalogoDetalle) },
  { path: 'mantenimiento', loadComponent: () => import('./paginas/mantenimiento/mantenimiento').then((m) => m.Mantenimiento) },
  { path: 'visitas', loadComponent: () => import('./paginas/visitas/visitas').then((m) => m.Visitas) },
  { path: 'reportes', loadComponent: () => import('./paginas/reportes/reportes').then((m) => m.Reportes) },
  { path: '**', loadComponent: () => import('./paginas/no-encontrado/no-encontrado').then((m) => m.NoEncontrado) },
];
