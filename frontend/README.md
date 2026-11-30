# InmoGestión 360

Plataforma de gestión inmobiliaria — Caso Práctico de Programación Móvil (Universidad Técnica de Machala), desarrollada con **Angular 22** (componentes standalone, servicios inyectables, Router con lazy-loading) y persistencia real en `localStorage` del navegador. No requiere backend.

## Ejecutar el proyecto

```bash
npm install
ng serve
```

Abrir `http://localhost:4200/`. Los datos (15 inmuebles, 5 propietarios, 3 oficinas, 8 clientes, 12 visitas) se siembran automáticamente la primera vez y luego persisten en el navegador.

```bash
ng build   # compilación de producción
ng test    # pruebas unitarias (Vitest) de las reglas de negocio
```

## Dependencias principales

| Paquete | Uso |
|---|---|
| `@angular/core`, `@angular/common`, `@angular/forms` | Framework base y formularios con plantillas (`ngModel`) |
| `@angular/router` | Rutas: `dashboard`, `catalogo`, `catalogo/:id`, `mantenimiento`, `visitas`, `reportes`, `**` (404), todas cargadas de forma diferida |
| `rxjs` | `BehaviorSubject` por colección para el estado reactivo de cada servicio |
| `vitest` (dev) | Ejecutor de pruebas unitarias |

No se usan librerías de gráficos ni de UI externas: los gráficos del dashboard y todo el sistema visual están hechos con CSS/HTML propio.

## Estructura de carpetas

```
src/app/
├── entidades/        # Clases e interfaces del dominio (sin lógica de negocio)
│   ├── inmueble.ts, oficina.ts, propietario.ts, cliente.ts, visita.ts
│   ├── caracteristicas.ts   # unión discriminada: Villa | Local | Residencial
│   └── tipos.ts             # tipos literales compartidos (TipoInmueble, Modalidad, ...)
├── servicios/        # Un servicio por entidad: BehaviorSubject + reglas de negocio + persistencia
│   ├── inmueble.service.ts, oficina.service.ts, propietario.service.ts,
│   │   cliente.service.ts, visita.service.ts
│   ├── almacenamiento.util.ts   # cargar<T>()/guardar<T>() genéricos sobre localStorage
│   └── seed.data.ts             # datos iniciales de siembra
├── controlador/      # Un controlador por entidad: delega 1:1 en el servicio (única
│                       superficie que los componentes pueden inyectar)
├── paginas/          # Un componente standalone por ruta (lazy-loaded)
│   ├── dashboard/, catalogo/, catalogo-detalle/, mantenimiento/, visitas/,
│   │   reportes/, no-encontrado/
├── components/       # Piezas reutilizables sin lógica de negocio propia
│   ├── tarjeta-inmueble/, grafico-barras/
│   └── inmueble-form/, propietario-form/, oficina-form/, visita-form/  (modales)
├── app.ts / app.html / app.css   # shell: encabezado + navegación + <router-outlet>
└── app.routes.ts
```

Patrón de capas: **Componente → Controlador → Servicio**. Las vistas nunca contienen lógica de validación ni de persistencia; toda regla de negocio vive en `servicios/`.

## Entregables

La carpeta [`entregables/`](entregables/) contiene:
- `InmoGestion360-Documento.docx` — documento de diseño: análisis del dominio, diagrama de clases, arquitectura, decisiones de diseño, capturas de pantalla y demostración de los 6 casos de consulta exigidos.
- `capturas/` — las capturas de pantalla originales usadas en el documento (18 imágenes).
- `herramientas/` — scripts usados para generar el documento y las capturas (no forman parte de la aplicación; se conservan por si se necesita regenerar algo).
