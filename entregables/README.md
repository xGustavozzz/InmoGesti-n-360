# Entregables — InmoGestión 360, fase 2

| Archivo | Contenido |
|---|---|
| `InmoGestion360-Fase2-Documento.pdf` | Documento técnico: arquitectura, modelo, reglas de negocio y evidencias |
| `InmoGestion360-Fase2-Documento.docx` | El mismo documento en formato editable |
| `InmoGestion360.postman_collection.json` | Colección de Postman con 94 peticiones en 15 carpetas |
| `diagramas/diagrama-clases.png` | Diagrama de clases del dominio (12 entidades) |
| `diagramas/modelo-base-datos.png` | Modelo relacional de las 12 tablas |
| `diagramas/*.html` | Fuentes Mermaid de ambos diagramas |
| `capturas/` | 31 capturas de la aplicación en funcionamiento |
| `herramientas/` | Scripts que regeneran todo lo anterior |

## Índice de capturas

| # | Captura | Qué demuestra |
|---|---|---|
| 01 | Login | Acceso con las tres cuentas de demostración |
| 02–04 | Panel | 20 indicadores, 6 gráficos y próximos vencimientos |
| 05–06 | Catálogo | Búsqueda avanzada y ficha de detalle con galería |
| 07–09 | Inmuebles | Tabla, formulario con validación por tipo y galería de imágenes |
| 10–11 | Visitas | Agenda y formulario de programación |
| 12–16 | Contratos | Tabla, alta, detalle, cuotas y garantía |
| 17–19 | Pagos | Cuotas, registro de abono y garantías en custodia |
| 20–22 | Catálogos | Oficinas, arrendatarios y cuentas de acceso |
| 23–26 | Consultas | Cuatro de las diez consultas obligatorias |
| 27 | Reportes | Los siete reportes exportables |
| 28–29 | Validaciones | Rechazo por solapamiento y por cobros registrados |
| 30 | Portal | Vista del arrendatario, limitada a sus datos |
| 31 | Swagger | Documentación interactiva de la API |

## Regenerar los entregables

```bash
cd herramientas
npm install
node capturar-diagramas.mjs   # diagramas a PNG
node generar-postman.mjs      # requiere el backend en ejecución
node capturar-pantallas.mjs   # requiere backend y frontend en ejecución
node generar-documento.mjs    # documento Word con diagramas y capturas
```
