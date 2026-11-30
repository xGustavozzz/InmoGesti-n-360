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
├── backend/     API REST con NestJS + TypeORM + PostgreSQL
└── frontend/    Aplicación Angular 22 (standalone, zoneless)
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

La API queda en `http://localhost:3000/api` y la documentación interactiva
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

| Entidad | Registros |
|---|---|
| Inmuebles | 25 |
| Propietarios | 10 |
| Oficinas | 5 |
| Arrendatarios | 15 |
| Clientes interesados | 12 |
| Contratos | 20 (14 activos, 3 finalizados, 2 pendientes, 1 cancelado) |
| Cuotas de arriendo | 161 |
| Visitas | 20 |
| Garantías | 17 (con 21 movimientos) |
| Usuarios | 6 |
| Imágenes de inmuebles | 50 |

Las fechas están elegidas para que las consultas del caso devuelvan resultados:
hay contratos que vencen dentro de los próximos 30 días, cuotas vencidas y
parciales, e inmuebles con historial de varios arrendatarios.

---

## Arquitectura

El backend conserva el patrón de la fase 1, **Controlador → Servicio**, con una
carpeta por módulo de dominio:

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
└── seed/             carga de datos de demostración
```

### Decisiones de diseño

- **Transacciones.** El alta de un contrato crea el contrato, las cuotas mensuales
  y la garantía en una sola transacción; si algo falla, nada queda a medias.
- **Borrado lógico.** Un contrato con movimientos económicos nunca se borra
  físicamente (`@DeleteDateColumn`). Oficinas, arrendatarios y usuarios se
  desactivan en lugar de eliminarse cuando tienen historial.
- **Estados derivados.** El estado de una cuota (`Pendiente`, `Parcial`, `Pagado`,
  `Vencido`) se calcula del saldo en el servidor; el cliente nunca lo envía.
- **Índices únicos parciales.** Una visita no puede repetirse en el mismo
  inmueble, fecha y hora salvo que la anterior esté cancelada.
- **Contraseñas.** Hash bcrypt, en una columna `select: false` y marcada
  `@Exclude()`, de modo que no puede filtrarse en ninguna respuesta.
- **Validación.** `ValidationPipe` global con `whitelist` y
  `forbidNonWhitelisted`; las características de un inmueble se validan según su
  tipo (una villa exige cocinas y parcela, un local exige accesos y
  acondicionamiento).

---

## Reglas de negocio implementadas

- Un inmueble no admite dos contratos vigentes con fechas solapadas.
- Un contrato solo transita `Pendiente → Activo → Finalizado`, con `Cancelado`
  disponible mientras no haya cobros registrados.
- Al activar un contrato el inmueble pasa a `Alquilado`; al finalizarlo vuelve a
  `Disponible` y las cuotas futuras aún no cobradas se anulan.
- Un abono no puede superar el saldo de la cuota.
- Los descuentos y devoluciones de una garantía no pueden exceder el saldo en
  custodia.
- No se agendan visitas a inmuebles vendidos o alquilados.
- El canon pactado en un contrato no cambia si luego varía el precio publicado
  del inmueble.

---

## Estado de avance

- [x] Modelo de dominio y base de datos (12 entidades)
- [x] Script de carga de datos con los mínimos exigidos
- [x] Autenticación JWT con tres roles y guards globales
- [x] CRUD con paginación, filtros y ordenamiento del lado del servidor
- [x] Contratos, pagos y garantías con transacciones y reglas de negocio
- [ ] Panel de indicadores y consultas avanzadas
- [ ] Gestión de imágenes por el backend
- [ ] Integración del frontend con la API
- [ ] Back office con Angular Material
- [ ] Reportes exportables a PDF y Excel
