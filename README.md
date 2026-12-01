# InmoGestión 360 — Fase 2 (Full Stack)

Sistema de gestión inmobiliaria para la inmobiliaria **InmoGestión 360**. Esta segunda
fase sustituye el almacenamiento en `localStorage` de la fase 1 por una arquitectura
completa con API REST y base de datos relacional.

```
Angular 22 + Angular Material  ⇄  API REST (JSON)  ⇄  NestJS 12  ⇄  PostgreSQL 17
```

**Autor:** Gustavo Merchán · Universidad Técnica de Machala

---

## Estructura del repositorio

```
inmogestion360-fullstack/
├── backend/        API REST con NestJS + TypeORM + PostgreSQL
├── frontend/       Aplicación Angular 22 (standalone, señales)
└── entregables/    Documento, diagramas, colección Postman y capturas
```

---

## Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 22 o superior |
| PostgreSQL | 17 |
| npm | 10 o superior |

---

## Puesta en marcha

### 1. Base de datos

Crear el rol y la base (una sola vez), con `psql` como superusuario:

```sql
CREATE ROLE inmogestion LOGIN PASSWORD 'InmoGestion360.dev';
CREATE DATABASE inmogestion360 OWNER inmogestion;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # ajustar credenciales si hace falta
npm run seed             # crea las tablas y carga los datos de demostración
npm run start:dev
```

La API queda en `http://localhost:3000/api` (94 operaciones sobre 67 rutas) y la documentación interactiva
**Swagger** en `http://localhost:3000/api/docs`.

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

La aplicación queda en `http://localhost:4200`.

---

## Usuarios de prueba

El seed crea seis cuentas; todas comparten la contraseña **`Inmo.2026`**.

| Rol | Correo | Alcance |
|---|---|---|
| Administrador | `admin@inmogestion360.ec` | Acceso total, incluido el panel y la gestión de usuarios |
| Agente | `agente.machala@inmogestion360.ec` | Inmuebles, clientes, visitas, contratos y pagos |
| Agente | `agente.guayaquil@inmogestion360.ec` | Igual que el anterior |
| Arrendatario | `andrea.mendoza@correo.com` | Solo sus contratos y sus cuotas |
| Arrendatario | `bryan.zambrano@correo.com` | Solo sus contratos y sus cuotas |
| Arrendatario | `karla.aguilar@correo.com` | Solo sus contratos y sus cuotas |

---

## Datos de demostración

`npm run seed` deja la base en un estado reproducible que cumple los mínimos del caso:

| Entidad | Mínimo | Cargados |
|---|---|---|
| Inmuebles | 25 | 25 |
| Propietarios | 10 | 10 |
| Oficinas | 5 | 5 |
| Arrendatarios | 15 | 15 |
| Contratos | 20 | 20 (14 activos, 3 finalizados, 2 pendientes, 1 cancelado) |
| Registros de pagos | 60 | 175 |
| Visitas | 20 | 20 |
| Usuarios | 6 | 6 |
| Clientes interesados | — | 12 |
| Imágenes de inmuebles | — | 50 |
| Garantías / movimientos | — | 17 / 21 |

Las fechas están elegidas para que las consultas del caso devuelvan resultados: hay
contratos que vencen dentro de los próximos 30 días, cuotas vencidas y parciales, e
inmuebles con historial de varios arrendatarios. El seed también escribe en disco las
50 imágenes de los inmuebles, de modo que el catálogo no muestre fotografías rotas.

---

## Arquitectura

Ambos proyectos conservan el patrón de la fase 1, **Componente → Controlador →
Servicio**, con una carpeta por módulo de dominio.

```
backend/src/
├── comun/            tipos, utilidades de fecha y dinero, decoradores, DTO de paginación
├── config/           configuración de TypeORM
├── auth/             login JWT, estrategia Passport, guards de sesión y de rol
├── usuarios/         cuentas y roles
├── oficinas/         sucursales
├── propietarios/     dueños de los inmuebles
├── clientes/         interesados que solicitan visitas
├── arrendatarios/    inquilinos, con historial de arrendamientos
├── inmuebles/        catálogo, características por tipo, disponibilidad e imágenes
├── visitas/          agenda de visitas
├── contratos/        contratos, máquina de estados y plan de pagos
├── pagos/            cuotas mensuales, abonos parciales y estado de cuenta
├── garantias/        garantías en custodia y sus movimientos
├── consultas/        las diez consultas obligatorias del caso
├── panel/            indicadores y series de los gráficos
├── reportes/         generación de Excel y PDF
└── seed/             carga de datos de demostración

frontend/src/app/
├── nucleo/           sesión, interceptores, guards, lista remota paginada
├── modelos/          tipos e interfaces que reflejan la API
├── servicios/        una clase HTTP por recurso
├── controlador/      estado de pantalla en señales y orquestación
├── components/       tarjetas, gráficos y diálogos reutilizables
└── paginas/          login, panel, catálogo, back office, consultas, reportes y portal
```

### Decisiones de diseño

- **Transacciones.** El alta de un contrato crea el contrato, sus cuotas mensuales y la
  garantía en una sola transacción; si algo falla, nada queda a medias.
- **Borrado lógico.** Un contrato con movimientos económicos nunca se borra
  físicamente (`@DeleteDateColumn`). Oficinas, arrendatarios y usuarios se desactivan
  en lugar de eliminarse cuando tienen historial.
- **Estados derivados.** El estado de una cuota (`Pendiente`, `Parcial`, `Pagado`,
  `Vencido`) se calcula del saldo en el servidor; el cliente nunca lo envía.
- **Índices únicos parciales.** Una visita no puede repetirse en el mismo inmueble,
  fecha y hora salvo que la anterior esté cancelada.
- **Contraseñas.** Hash bcrypt, en una columna `select: false` y marcada `@Exclude()`,
  de modo que no puede filtrarse en ninguna respuesta.
- **Seguridad por omisión.** Dos guards globales protegen toda la API: una ruta nueva
  nace protegida y se abre explícitamente con `@Publico()` o `@Roles()`.
- **Validación en ambos lados.** `ValidationPipe` global con `whitelist` y
  `forbidNonWhitelisted`; las características de un inmueble se validan según su tipo
  (una villa exige cocinas y parcela, un local exige accesos y acondicionamiento).
- **Gráficos sin dependencias.** Las series llegan ya agregadas desde la base de datos
  y se dibujan con CSS y SVG propios, sin librería de gráficos.

---

## Reglas de negocio implementadas

- Un inmueble no admite dos contratos vigentes con fechas solapadas.
- Un contrato solo transita `Pendiente → Activo → Finalizado`, con `Cancelado`
  disponible mientras no haya cobros registrados.
- Al activar un contrato el inmueble pasa a `Alquilado`; al finalizarlo vuelve a
  `Disponible` y las cuotas futuras aún no cobradas se anulan.
- Un abono no puede superar el saldo de la cuota.
- Los descuentos y devoluciones de una garantía no pueden exceder el saldo en custodia.
- No se agendan visitas a inmuebles vendidos o alquilados.
- El canon pactado en un contrato no cambia si luego varía el precio publicado.

---

## Consultas obligatorias

Los diez casos del enunciado se resuelven con SQL agregado y tienen cada uno su
endpoint. La aplicación incluye una pantalla que los ejecuta con sus parámetros.

| # | Consulta | Endpoint |
|---|---|---|
| 1 | Casas disponibles por ciudad y rango de precios | `GET /consultas/casas-disponibles` |
| 2 | Inmuebles actualmente alquilados | `GET /consultas/inmuebles-alquilados` |
| 3 | Contratos que vencerán en los próximos 30 días | `GET /consultas/contratos-por-vencer` |
| 4 | Arrendatarios con pagos vencidos | `GET /consultas/arrendatarios-con-mora` |
| 5 | Ingresos por período | `GET /consultas/ingresos-por-periodo` |
| 6 | Historial de alquileres por inmueble | `GET /consultas/historial-inmueble/{id}` |
| 7 | Oficinas con mayor número de contratos activos | `GET /consultas/oficinas-por-contratos` |
| 8 | Pagos pendientes por arrendatario | `GET /consultas/pagos-pendientes-por-arrendatario` |
| 9 | Inmuebles con mayor ocupación durante un período | `GET /consultas/mayor-ocupacion` |
| 10 | Garantías pendientes de devolución | `GET /consultas/garantias-pendientes` |

---

## Reportes

| Reporte | Formato | Endpoint |
|---|---|---|
| Cartera de contratos | Excel | `GET /reportes/cartera.xlsx` |
| Catálogo de inmuebles | Excel | `GET /reportes/inmuebles.xlsx` |
| Cuotas en mora | Excel | `GET /reportes/mora.xlsx` |
| Ingresos por período | Excel | `GET /reportes/ingresos.xlsx` |
| Resumen gerencial | PDF | `GET /reportes/resumen-gerencial.pdf` |
| Ficha de un inmueble | PDF | `GET /reportes/inmueble/{id}.pdf` |
| Estado de cuenta de un contrato | PDF | `GET /reportes/contrato/{id}.pdf` |

---

## Pruebas

```bash
cd backend  && npx vitest run    # 12 pruebas
cd frontend && npm test          # 10 pruebas
```

Las del backend cubren las utilidades de fecha y dinero de las que depende el plan de
pagos (cambio de año, meses cortos, años bisiestos, redondeo). Las del frontend cubren
el servicio de sesión y la lista remota paginada.

---

## Entregables

La carpeta `entregables/` contiene:

| Archivo | Contenido |
|---|---|
| `InmoGestion360-Fase2-Documento.docx` / `.pdf` | Documento técnico de 21 páginas |
| `diagramas/diagrama-clases.png` | Diagrama de clases del dominio |
| `diagramas/modelo-base-datos.png` | Modelo relacional de las 12 tablas |
| `InmoGestion360.postman_collection.json` | 94 peticiones en 15 carpetas |
| `capturas/` | 31 capturas de la aplicación en funcionamiento |
| `herramientas/` | Scripts que generan los diagramas, la colección, las capturas y el documento |

### Colección de Postman

1. Importar `InmoGestion360.postman_collection.json`.
2. Ejecutar **Iniciar sesión y obtener el token JWT** en la carpeta *Autenticación*;
   el token se guarda solo en la variable `{{token}}`.
3. El resto de peticiones ya lo envían como Bearer heredado de la colección.

La colección se genera desde el propio OpenAPI del backend, de modo que no puede
desincronizarse de la API:

```bash
cd entregables/herramientas
npm install
node generar-postman.mjs     # requiere el backend en ejecución
node capturar-diagramas.mjs
node capturar-pantallas.mjs  # requiere backend y frontend en ejecución
node generar-documento.mjs
```

---

## Estado

Todos los requisitos de la fase 2 están implementados y verificados:

- [x] Modelo de dominio y base de datos (12 entidades)
- [x] Script de carga de datos con los mínimos exigidos
- [x] Autenticación JWT con tres roles y guards globales
- [x] CRUD con paginación, filtros y ordenamiento del lado del servidor
- [x] Contratos, pagos y garantías con transacciones y reglas de negocio
- [x] Panel de indicadores y las diez consultas obligatorias
- [x] Gestión de imágenes por el backend
- [x] Integración del frontend con la API REST
- [x] Back office con Angular Material
- [x] Reportes exportables a PDF y Excel
- [x] Documentación Swagger, colección Postman, diagramas y capturas
