/**
 * Genera el documento técnico de la fase 2 en formato Word.
 * Uso: node generar-documento.mjs
 */
import {
  AlignmentType, BorderStyle, Document, HeadingLevel, ImageRun, LevelFormat, Packer,
  PageBreak, PageOrientation, Paragraph, ShadingType, Table, TableCell, TableRow,
  TextRun, WidthType,
} from 'docx';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const SALIDA = path.join(RAIZ, 'InmoGestion360-Fase2-Documento.docx');

// Carta: 8.5 x 11 pulgadas en DXA (1440 por pulgada).
const PAGINA = { width: 12240, height: 15840 };
const MARGEN = 1440;
const ANCHO_UTIL = PAGINA.width - MARGEN * 2;

const TINTA = '141414';
const VERDE = '1F6F54';
const GRIS = '4A473E';
const LIMA = 'E7F5A8';

// ---------------------------------------------------------------- utilidades

const parrafo = (texto, opciones = {}) =>
  new Paragraph({
    spacing: { after: opciones.after ?? 140, line: 300 },
    alignment: opciones.alineacion ?? AlignmentType.JUSTIFIED,
    children: [new TextRun({ text: texto, size: opciones.size ?? 21, color: opciones.color ?? '222222' })],
  });

const titulo1 = (texto) => new Paragraph({ text: texto, heading: HeadingLevel.HEADING_1 });
const titulo2 = (texto) => new Paragraph({ text: texto, heading: HeadingLevel.HEADING_2 });

const vinheta = (texto) =>
  new Paragraph({
    numbering: { reference: 'vinhetas', level: 0 },
    spacing: { after: 70, line: 290 },
    children: [new TextRun({ text: texto, size: 21, color: '222222' })],
  });

/** Celda con ancho explícito en DXA, como exige Word. */
function celda(contenido, ancho, opciones = {}) {
  return new TableCell({
    width: { size: ancho, type: WidthType.DXA },
    margins: { top: 90, bottom: 90, left: 130, right: 130 },
    shading: opciones.fondo
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opciones.fondo }
      : undefined,
    children: [
      new Paragraph({
        spacing: { after: 0, line: 280 },
        alignment: opciones.alineacion ?? AlignmentType.LEFT,
        children: [
          new TextRun({
            text: contenido,
            bold: opciones.negrita ?? false,
            size: opciones.size ?? 19,
            color: opciones.color ?? '222222',
            font: opciones.mono ? 'Consolas' : undefined,
          }),
        ],
      }),
    ],
  });
}

/** Tabla con encabezado verde y filas alternas. */
function tabla(encabezados, filas, proporciones) {
  const anchos = proporciones.map((p) => Math.round(ANCHO_UTIL * p));
  // El redondeo debe cuadrar exactamente con el ancho total.
  anchos[anchos.length - 1] = ANCHO_UTIL - anchos.slice(0, -1).reduce((a, b) => a + b, 0);

  return new Table({
    width: { size: ANCHO_UTIL, type: WidthType.DXA },
    columnWidths: anchos,
    rows: [
      new TableRow({
        tableHeader: true,
        children: encabezados.map((texto, i) =>
          celda(texto, anchos[i], { fondo: VERDE, negrita: true, color: 'FFFFFF', size: 19 }),
        ),
      }),
      ...filas.map(
        (fila, indice) =>
          new TableRow({
            children: fila.map((texto, i) =>
              celda(String(texto), anchos[i], { fondo: indice % 2 === 1 ? 'F4F2EC' : undefined }),
            ),
          }),
      ),
    ],
  });
}

/** Inserta una imagen escalada al ancho útil. */
async function imagen(rutaRelativa, anchoPx, altoPx, leyenda) {
  const completa = path.join(RAIZ, rutaRelativa);
  if (!existsSync(completa)) return [parrafo(`[No se encontró la imagen ${rutaRelativa}]`)];

  const datos = await readFile(completa);
  const hijos = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [new ImageRun({ data: datos, type: 'png', transformation: { width: anchoPx, height: altoPx } })],
    }),
  ];
  if (leyenda) {
    hijos.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: leyenda, size: 17, italics: true, color: GRIS })],
      }),
    );
  }
  return hijos;
}

/** Relación ancho/alto real de la imagen para no deformarla. */
async function medidas(rutaRelativa, anchoDestino) {
  const completa = path.join(RAIZ, rutaRelativa);
  if (!existsSync(completa)) return { ancho: anchoDestino, alto: Math.round(anchoDestino * 0.62) };

  const datos = await readFile(completa);
  // Cabecera PNG: el tamaño está en los bytes 16..24.
  const ancho = datos.readUInt32BE(16);
  const alto = datos.readUInt32BE(20);
  return { ancho: anchoDestino, alto: Math.round((alto / ancho) * anchoDestino) };
}

/**
 * El ancho útil de la página es de 624 px y el alto de 864 px: si la imagen
 * excede el alto disponible se reduce en proporción para que no se desborde.
 */
const ANCHO_MAXIMO_PX = 615;
const ALTO_MAXIMO_PX = 690;

async function figura(rutaRelativa, leyenda, anchoDestino = 615) {
  let { ancho, alto } = await medidas(rutaRelativa, Math.min(anchoDestino, ANCHO_MAXIMO_PX));
  if (alto > ALTO_MAXIMO_PX) {
    ancho = Math.round(ancho * (ALTO_MAXIMO_PX / alto));
    alto = ALTO_MAXIMO_PX;
  }
  return imagen(rutaRelativa, ancho, alto, leyenda);
}

// ------------------------------------------------------------------ contenido

const hijos = [];

// --------- Portada
hijos.push(
  new Paragraph({ spacing: { before: 1800, after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'UNIVERSIDAD TÉCNICA DE MACHALA', bold: true, size: 24, color: GRIS })] }),
  new Paragraph({ spacing: { before: 60, after: 600 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Aplicaciones Web · Octavo semestre', size: 21, color: GRIS })] }),
  new Paragraph({ spacing: { after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'INMOGESTIÓN 360', bold: true, size: 64, color: TINTA })] }),
  new Paragraph({ spacing: { before: 100, after: 700 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Segunda fase · Aplicación full stack', size: 30, color: VERDE })] }),
  new Paragraph({ spacing: { after: 160 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Angular 22 + Angular Material  ⇄  API REST  ⇄  NestJS 12  ⇄  PostgreSQL 17', size: 22, color: GRIS })] }),
  new Paragraph({ spacing: { before: 900, after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Autor: Gustavo Merchán', bold: true, size: 24, color: TINTA })] }),
  new Paragraph({ spacing: { before: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `Documento generado el ${new Date().toLocaleDateString('es-EC')}`, size: 20, color: GRIS })] }),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 1. Introducción
hijos.push(
  titulo1('1. Introducción y alcance'),
  parrafo(
    'InmoGestión 360 es un sistema de gestión inmobiliaria. En la primera fase se construyó un prototipo ' +
    'en Angular con persistencia en el almacenamiento local del navegador. Esta segunda fase sustituye ese ' +
    'almacenamiento por una arquitectura completa: un backend con API REST, una base de datos relacional y ' +
    'un cliente Angular que consume esa API.',
  ),
  parrafo(
    'El alcance se amplía más allá del catálogo: ahora el sistema administra el ciclo de vida completo del ' +
    'arrendamiento, es decir contratos, cuotas mensuales, cobranza y garantías en custodia, con control de ' +
    'acceso por rol y un panel de indicadores calculado en la base de datos.',
  ),
  titulo2('1.1. Tecnologías utilizadas'),
  tabla(
    ['Capa', 'Tecnología', 'Función'],
    [
      ['Cliente', 'Angular 22, componentes standalone y señales', 'Interfaz, estado de pantalla y consumo de la API'],
      ['Diseño', 'Angular Material 22', 'Tablas, diálogos, formularios y pestañas'],
      ['Transporte', 'API REST sobre JSON', 'Contrato entre cliente y servidor'],
      ['Servidor', 'NestJS 12 sobre Node.js, en ESM', 'Controladores, servicios y reglas de negocio'],
      ['Persistencia', 'TypeORM 1.1', 'Mapeo objeto-relacional y transacciones'],
      ['Base de datos', 'PostgreSQL 17', 'Almacenamiento, integridad referencial e índices'],
      ['Seguridad', 'JWT con Passport y bcrypt', 'Autenticación y autorización por rol'],
      ['Documentación', 'Swagger (OpenAPI) y Postman', 'Descripción y prueba de las 94 operaciones de la API'],
      ['Reportes', 'ExcelJS y PDFKit', 'Exportación a Excel y PDF'],
    ],
    [0.17, 0.33, 0.5],
  ),
  parrafo(''),
);

// --------- 2. Arquitectura
hijos.push(
  titulo1('2. Arquitectura de la solución'),
  parrafo(
    'La solución es un monorepo con dos proyectos independientes que se ejecutan por separado y se ' +
    'comunican únicamente por HTTP. El frontend no conoce la base de datos y el backend no conoce la ' +
    'interfaz: el único acuerdo entre ambos es el conjunto de rutas y los objetos JSON que intercambian.',
  ),
  titulo2('2.1. Organización del backend'),
  parrafo(
    'El backend conserva el patrón de la primera fase, Controlador → Servicio, con una carpeta por módulo ' +
    'de dominio. El controlador solo traduce HTTP: recibe la petición, valida su forma mediante un DTO y ' +
    'delega. El servicio concentra la regla de negocio y es el único que habla con el repositorio.',
  ),
  tabla(
    ['Módulo', 'Responsabilidad'],
    [
      ['comun', 'Tipos del dominio, utilidades de fecha y dinero, decoradores y DTO de paginación'],
      ['config', 'Configuración de TypeORM a partir de las variables de entorno'],
      ['auth', 'Login, emisión y verificación del token, guards de sesión y de rol'],
      ['usuarios', 'Cuentas de acceso y su vínculo con la ficha del arrendatario'],
      ['oficinas, propietarios, clientes, arrendatarios', 'Catálogos con búsqueda, paginación y bajas controladas'],
      ['inmuebles', 'Catálogo, características por tipo, disponibilidad e imágenes'],
      ['visitas', 'Agenda con control de choque de horarios'],
      ['contratos', 'Máquina de estados, solapamiento y generación del plan de pagos'],
      ['pagos', 'Cuotas, abonos parciales y estado de cuenta'],
      ['garantias', 'Garantías en custodia, descuentos y devoluciones'],
      ['consultas', 'Los diez casos de consulta obligatorios'],
      ['panel', 'Indicadores y series para los gráficos'],
      ['reportes', 'Generación de archivos Excel y PDF'],
      ['seed', 'Carga de los datos de demostración'],
    ],
    [0.34, 0.66],
  ),
  parrafo(''),
  titulo2('2.2. Organización del frontend'),
  parrafo(
    'El cliente mantiene la separación Componente → Controlador → Servicio. Los servicios son HTTP puro: ' +
    'una clase por recurso que solo arma la petición. Los controladores guardan el estado de la pantalla ' +
    'en señales y orquestan las llamadas. Los componentes se limitan a mostrar ese estado y a emitir ' +
    'acciones, de modo que la vista no contiene lógica de negocio.',
  ),
  parrafo(
    'Para no repetir la misma lógica en cada listado se creó ListaRemota, una clase que concentra el ' +
    'estado de cualquier tabla paginada por el servidor: filas, total, página, tamaño, orden, filtros y ' +
    'bandera de carga. Los nueve controladores la componen en lugar de heredar de ella.',
  ),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 3. Modelo de dominio
hijos.push(
  titulo1('3. Modelo de dominio'),
  parrafo(
    'El dominio quedó en doce entidades. A las cinco de la primera fase (inmueble, imagen, propietario, ' +
    'oficina, cliente y visita) se suman las que exige la ampliación: arrendatario, contrato, pago, ' +
    'garantía, movimiento de garantía y usuario.',
  ),
  ...(await figura('diagramas/diagrama-clases.png', 'Figura 1. Diagrama de clases del dominio.', 630)),
  titulo2('3.1. Decisiones de modelado'),
  vinheta(
    'Cliente y arrendatario son entidades distintas. El cliente es quien solicita una visita y puede no ' +
    'llegar a arrendar; el arrendatario es quien firma un contrato y tiene obligaciones económicas.',
  ),
  vinheta(
    'El contrato guarda su propio canon mensual en lugar de leer el precio del inmueble, porque el canon ' +
    'pactado no debe cambiar si más adelante se actualiza el precio publicado.',
  ),
  vinheta(
    'La garantía se modela aparte del contrato y con sus propios movimientos, de modo que queda ' +
    'registrado quién recibió el dinero, cuánto se descontó y cuándo se devolvió.',
  ),
  vinheta(
    'Las características particulares del inmueble (habitaciones, parcela, accesos, acondicionamiento) ' +
    'viven en la misma tabla y admiten nulos, y es la validación por tipo la que exige unas u otras. ' +
    'Separarlas en tablas por tipo habría complicado las consultas sin aportar integridad real.',
  ),
  vinheta(
    'El usuario se relaciona uno a uno con el arrendatario: de ese vínculo depende lo que la persona ve ' +
    'en su portal, y el backend lo resuelve desde el token, no desde un parámetro del cliente.',
  ),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 4. Base de datos
hijos.push(
  titulo1('4. Base de datos'),
  parrafo(
    'El esquema lo genera TypeORM a partir de las entidades. Son doce tablas en PostgreSQL 17, con sus ' +
    'claves foráneas, enumerados nativos e índices únicos.',
  ),
  ...(await figura('diagramas/modelo-base-datos.png', 'Figura 2. Modelo relacional.', 560)),
  titulo2('4.1. Integridad'),
  tabla(
    ['Mecanismo', 'Dónde se aplica', 'Qué protege'],
    [
      ['Unicidad', 'referencia, codigo de contrato y de pago, identificación, correo', 'Evita registros duplicados'],
      ['Índice único parcial', 'visitas (inmueble, fecha, hora) salvo las canceladas', 'Impide dos visitas a la misma hora'],
      ['Índice único', 'pagos (contrato, período)', 'Impide dos cuotas del mismo mes'],
      ['Borrado lógico', 'contratos, con columna de fecha de eliminación', 'Conserva los movimientos económicos'],
      ['Desactivación', 'oficinas, arrendatarios y usuarios', 'Conserva el historial en lugar de borrarlo'],
      ['Transacciones', 'alta de contrato, abonos, liquidación de garantía', 'Evita que una operación quede a medias'],
      ['Decimales', 'columnas numeric con transformador', 'Evita errores de coma flotante en el dinero'],
    ],
    [0.22, 0.42, 0.36],
  ),
  parrafo(''),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 5. Seguridad
hijos.push(
  titulo1('5. Autenticación y autorización'),
  parrafo(
    'El acceso se resuelve con JSON Web Tokens. El usuario envía correo y contraseña al endpoint de login; ' +
    'el servidor compara la contraseña con su hash bcrypt y, si coincide, emite un token firmado que ' +
    'incluye el identificador, el rol y, cuando corresponde, la ficha de arrendatario asociada.',
  ),
  parrafo(
    'Toda la API está protegida por omisión: dos guards globales se aplican a cada petición. El primero ' +
    'exige un token válido salvo en los endpoints marcados como públicos; el segundo compara el rol del ' +
    'token con los roles declarados en el endpoint. Esto evita el error habitual de olvidar proteger una ' +
    'ruta nueva, porque el comportamiento por defecto es denegar.',
  ),
  tabla(
    ['Rol', 'Puede', 'No puede'],
    [
      ['Administrador', 'Todo: catálogos, contratos, pagos, panel, reportes y cuentas de acceso', '—'],
      ['Agente', 'Inmuebles, clientes, visitas, contratos, pagos, consultas y reportes', 'Gestionar cuentas ni dar de baja registros'],
      ['Arrendatario', 'Ver el catálogo y, en su portal, sus contratos y sus cuotas', 'Entrar al back office ni ver datos de terceros'],
    ],
    [0.2, 0.46, 0.34],
  ),
  parrafo(''),
  titulo2('5.1. Cuidados adicionales'),
  vinheta('La contraseña se guarda como hash bcrypt en una columna que no se selecciona por omisión y está marcada para excluirse de toda respuesta.'),
  vinheta('El login responde el mismo mensaje para un correo inexistente y para una contraseña incorrecta, de modo que no revela qué cuentas existen.'),
  vinheta('El portal del arrendatario filtra por la ficha que viaja en el token, no por un parámetro enviado por el cliente.'),
  vinheta('Las credenciales reales viven en un archivo de entorno que no se versiona; el repositorio solo incluye la plantilla de ejemplo.'),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 6. Reglas de negocio
hijos.push(
  titulo1('6. Reglas de negocio'),
  parrafo(
    'Las reglas se implementan en el servidor y, cuando mejoran la experiencia, se anticipan también en el ' +
    'cliente. La validación del cliente es una cortesía; la que decide es la del servidor.',
  ),
  tabla(
    ['Regla', 'Cómo se aplica'],
    [
      ['Un inmueble no admite dos contratos vigentes solapados', 'Consulta de solapamiento dentro de la transacción de alta'],
      ['La fecha de fin debe ser posterior a la de inicio', 'Validación en el servicio antes de abrir la transacción'],
      ['El canon debe ser positivo', 'Validación en el DTO y en la columna'],
      ['Un abono no puede superar el saldo de la cuota', 'Comprobación contra el saldo leído dentro de la transacción'],
      ['No hay dos cuotas del mismo contrato y período', 'Índice único en la base de datos'],
      ['Un contrato con cobros no se cancela ni se elimina', 'Suma de abonos antes de permitir la operación'],
      ['El canon pactado no cambia con el precio publicado', 'El contrato guarda su propio canon'],
      ['Los descuentos no superan la garantía en custodia', 'Comprobación contra el saldo por devolver'],
      ['No se agendan visitas a inmuebles vendidos o alquilados', 'Comprobación del estado antes de crear la visita'],
      ['Al activar un contrato el inmueble queda alquilado', 'Actualización dentro de la misma transacción'],
      ['Al finalizar, las cuotas futuras impagas se anulan', 'Borrado de las cuotas pendientes posteriores a la fecha'],
    ],
    [0.46, 0.54],
  ),
  parrafo(''),
  titulo2('6.1. Ciclo de vida del contrato'),
  parrafo(
    'Un contrato nace Pendiente o Activo según se indique al crearlo. Desde Pendiente puede activarse o ' +
    'cancelarse; desde Activo puede finalizarse, renovarse o cancelarse mientras no registre cobros. ' +
    'Finalizado y Cancelado son estados terminales. Cualquier transición distinta se rechaza con un ' +
    'mensaje que explica por qué.',
  ),
  parrafo(
    'El alta es la operación más delicada porque toca cuatro tablas: inserta el contrato, genera una cuota ' +
    'por cada mes de vigencia, crea la garantía con su movimiento de recepción y, si se activa, marca el ' +
    'inmueble como alquilado. Todo ocurre en una sola transacción, de modo que un fallo en cualquier paso ' +
    'deja la base exactamente como estaba.',
  ),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 7. Consultas
hijos.push(
  titulo1('7. Consultas obligatorias'),
  parrafo(
    'Los diez casos de consulta del enunciado se resolvieron con SQL agregado en el servidor y se exponen ' +
    'cada uno en su propio endpoint, para poder demostrarlos uno a uno. La aplicación incluye además una ' +
    'pantalla que los ejecuta y muestra sus parámetros.',
  ),
  tabla(
    ['#', 'Consulta', 'Endpoint'],
    [
      ['1', 'Casas disponibles por ciudad y rango de precios', 'GET /consultas/casas-disponibles'],
      ['2', 'Inmuebles actualmente alquilados', 'GET /consultas/inmuebles-alquilados'],
      ['3', 'Contratos que vencerán en los próximos 30 días', 'GET /consultas/contratos-por-vencer'],
      ['4', 'Arrendatarios con pagos vencidos', 'GET /consultas/arrendatarios-con-mora'],
      ['5', 'Ingresos por período', 'GET /consultas/ingresos-por-periodo'],
      ['6', 'Historial de alquileres por inmueble', 'GET /consultas/historial-inmueble/{id}'],
      ['7', 'Oficinas con mayor número de contratos activos', 'GET /consultas/oficinas-por-contratos'],
      ['8', 'Pagos pendientes por arrendatario', 'GET /consultas/pagos-pendientes-por-arrendatario'],
      ['9', 'Inmuebles con mayor ocupación durante un período', 'GET /consultas/mayor-ocupacion'],
      ['10', 'Garantías pendientes de devolución', 'GET /consultas/garantias-pendientes'],
    ],
    [0.06, 0.52, 0.42],
  ),
  parrafo(''),
  parrafo(
    'La consulta de ocupación merece una nota: calcula los días que cada inmueble estuvo bajo contrato ' +
    'dentro del rango pedido, recortando cada contrato a los límites de ese rango, de modo que un ' +
    'contrato que empieza antes o termina después no infla el resultado.',
  ),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 8. Panel y reportes
hijos.push(
  titulo1('8. Panel de indicadores y reportes'),
  parrafo(
    'El panel calcula veinte indicadores en la base de datos y los entrega junto con seis series para los ' +
    'gráficos en una sola respuesta. Entre ellos están la tasa de ocupación, la tasa de cobranza del mes, ' +
    'la cartera vencida, el canon mensual vigente y el saldo de garantías en custodia.',
  ),
  ...(await figura('capturas/02-panel-indicadores.png', 'Figura 3. Panel de indicadores.', 620)),
  ...(await figura('capturas/03-panel-graficos.png', 'Figura 4. Gráficos del panel.', 620)),
  titulo2('8.1. Reportes'),
  parrafo(
    'Los reportes se generan en el servidor. Los de Excel usan ExcelJS, con encabezado fijo, autofiltro y ' +
    'formato de moneda; los de PDF usan PDFKit, con tablas que repiten su encabezado al cambiar de página. ' +
    'Como los endpoints están protegidos por token no pueden abrirse con un enlace directo: el cliente los ' +
    'descarga por HttpClient y los entrega al navegador como un archivo temporal.',
  ),
  tabla(
    ['Reporte', 'Formato', 'Contenido'],
    [
      ['Cartera de contratos', 'Excel', 'Contratos con inmueble, arrendatario, oficina, estado y cobranza'],
      ['Catálogo de inmuebles', 'Excel', 'Inventario con ubicación, características, precios y propietario'],
      ['Cuotas en mora', 'Excel', 'Cuotas vencidas con días de atraso y teléfono de contacto'],
      ['Ingresos por período', 'Excel', 'Facturado frente a cobrado mes a mes'],
      ['Resumen gerencial', 'PDF', 'Indicadores, distribución por ciudad y oficina, vencimientos y mora'],
      ['Ficha del inmueble', 'PDF', 'Datos, características, propietario, oficinas, visitas y contratos'],
      ['Estado de cuenta', 'PDF', 'Condiciones del contrato, resumen económico y detalle de cuotas'],
    ],
    [0.27, 0.13, 0.6],
  ),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 9. Datos y pruebas
hijos.push(
  titulo1('9. Datos de demostración y pruebas'),
  parrafo(
    'El comando npm run seed deja la base en un estado reproducible que cumple los mínimos exigidos. ' +
    'Las fechas están elegidas para que las consultas devuelvan resultados: hay contratos que vencen ' +
    'dentro de los próximos treinta días, cuotas vencidas y parciales, e inmuebles con historial de ' +
    'varios arrendatarios.',
  ),
  tabla(
    ['Entidad', 'Mínimo exigido', 'Cargados'],
    [
      ['Inmuebles', '25', '25'],
      ['Propietarios', '10', '10'],
      ['Oficinas', '5', '5'],
      ['Arrendatarios', '15', '15'],
      ['Contratos', '20', '20 (14 activos, 3 finalizados, 2 pendientes, 1 cancelado)'],
      ['Registros de pagos', '60', '175'],
      ['Visitas', '20', '20'],
      ['Usuarios', '6', '6 (1 administrador, 2 agentes, 3 arrendatarios)'],
      ['Clientes interesados', '—', '12'],
      ['Imágenes de inmuebles', '—', '50'],
      ['Garantías y movimientos', '—', '17 y 21'],
    ],
    [0.4, 0.22, 0.38],
  ),
  parrafo(''),
  titulo2('9.1. Pruebas automatizadas'),
  parrafo(
    'Se escribieron veintidós pruebas. En el backend, doce cubren las utilidades de fecha y dinero de las ' +
    'que depende el plan de pagos: cambio de año, meses cortos, años bisiestos y redondeo del dinero. En ' +
    'el frontend, diez cubren el servicio de sesión (login, roles, cierre) y la lista remota (parámetros ' +
    'enviados, vuelta a la primera página al filtrar, orden).',
  ),
  parrafo(
    'Las reglas de negocio se verificaron además de forma manual contra la API en ejecución, comprobando ' +
    'que el servidor rechaza los intentos inválidos: contratos solapados, abonos superiores al saldo, ' +
    'cancelación de un contrato con cobros, visitas duplicadas en el mismo horario y acceso de un ' +
    'arrendatario a secciones del back office.',
  ),
  ...(await figura('capturas/29-validacion-rechazo-del-servidor.png', 'Figura 5. El servidor rechaza cancelar un contrato que ya registra cobros.', 620)),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 10. Instalación
hijos.push(
  titulo1('10. Instalación y ejecución'),
  titulo2('10.1. Base de datos'),
  parrafo('Crear el rol y la base una sola vez, con psql como superusuario:'),
  new Paragraph({
    spacing: { after: 200 },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F2EC' },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: VERDE, space: 8 } },
    children: [
      new TextRun({ text: "CREATE ROLE inmogestion LOGIN PASSWORD 'InmoGestion360.dev';", font: 'Consolas', size: 19 }),
      new TextRun({ text: 'CREATE DATABASE inmogestion360 OWNER inmogestion;', font: 'Consolas', size: 19, break: 1 }),
    ],
  }),
  titulo2('10.2. Backend'),
  new Paragraph({
    spacing: { after: 200 },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F2EC' },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: VERDE, space: 8 } },
    children: [
      new TextRun({ text: 'cd backend', font: 'Consolas', size: 19 }),
      new TextRun({ text: 'npm install', font: 'Consolas', size: 19, break: 1 }),
      new TextRun({ text: 'cp .env.example .env', font: 'Consolas', size: 19, break: 1 }),
      new TextRun({ text: 'npm run seed', font: 'Consolas', size: 19, break: 1 }),
      new TextRun({ text: 'npm run start:dev', font: 'Consolas', size: 19, break: 1 }),
    ],
  }),
  parrafo('La API queda en http://localhost:3000/api y la documentación Swagger en http://localhost:3000/api/docs.'),
  titulo2('10.3. Frontend'),
  new Paragraph({
    spacing: { after: 200 },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F2EC' },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: VERDE, space: 8 } },
    children: [
      new TextRun({ text: 'cd frontend', font: 'Consolas', size: 19 }),
      new TextRun({ text: 'npm install', font: 'Consolas', size: 19, break: 1 }),
      new TextRun({ text: 'npm start', font: 'Consolas', size: 19, break: 1 }),
    ],
  }),
  parrafo('La aplicación queda en http://localhost:4200.'),
  titulo2('10.4. Cuentas de prueba'),
  tabla(
    ['Rol', 'Correo', 'Contraseña'],
    [
      ['Administrador', 'admin@inmogestion360.ec', 'Inmo.2026'],
      ['Agente', 'agente.machala@inmogestion360.ec', 'Inmo.2026'],
      ['Agente', 'agente.guayaquil@inmogestion360.ec', 'Inmo.2026'],
      ['Arrendatario', 'andrea.mendoza@correo.com', 'Inmo.2026'],
      ['Arrendatario', 'bryan.zambrano@correo.com', 'Inmo.2026'],
      ['Arrendatario', 'karla.aguilar@correo.com', 'Inmo.2026'],
    ],
    [0.24, 0.52, 0.24],
  ),
  parrafo(''),
  new Paragraph({ children: [new PageBreak()] }),
);

// --------- 11. Evidencias
hijos.push(
  titulo1('11. Evidencias'),
  parrafo(
    'La carpeta de entregables incluye treinta y un capturas de la aplicación en funcionamiento. A ' +
    'continuación se muestra una selección; el resto acompaña a este documento.',
  ),
  ...(await figura('capturas/01-login.png', 'Figura 6. Acceso al sistema.', 600)),
  ...(await figura('capturas/05-catalogo.png', 'Figura 7. Catálogo con búsqueda avanzada.', 600)),
  ...(await figura('capturas/12-contratos-tabla.png', 'Figura 8. Gestión de contratos.', 600)),
  ...(await figura('capturas/15-contratos-cuotas.png', 'Figura 9. Cuotas y estado de cuenta de un contrato.', 600)),
  ...(await figura('capturas/17-pagos-cuotas.png', 'Figura 10. Cobranza de cuotas.', 600)),
  ...(await figura('capturas/23-consultas-1-casas-disponibles.png', 'Figura 11. Consultas obligatorias.', 600)),
  ...(await figura('capturas/27-reportes.png', 'Figura 12. Reportes exportables.', 600)),
  ...(await figura('capturas/30-portal-arrendatario.png', 'Figura 13. Portal del arrendatario.', 600)),
  ...(await figura('capturas/31-swagger.png', 'Figura 14. Documentación Swagger de la API.', 600)),
);

// --------- 12. Cierre
hijos.push(
  new Paragraph({ children: [new PageBreak()] }),
  titulo1('12. Conclusiones'),
  parrafo(
    'La segunda fase cumple lo que pedía el enunciado: el almacenamiento local desapareció y en su lugar ' +
    'hay una base de datos relacional con doce tablas, una API REST documentada de noventa y cuatro ' +
    'operaciones sobre sesenta y siete rutas, y un cliente Angular que la consume con control de acceso ' +
    'por rol.',
  ),
  parrafo(
    'El punto que más trabajo exigió no fue la interfaz sino la consistencia: el alta de un contrato toca ' +
    'cuatro tablas y debe ser atómica, los estados de las cuotas se derivan del saldo y no se aceptan del ' +
    'cliente, y las bajas de registros con historial se resuelven desactivando en lugar de borrar. Esas ' +
    'decisiones son las que sostienen que los indicadores del panel y las consultas digan la verdad.',
  ),
  parrafo(
    'Quedan mejoras naturales para una tercera iteración: notificaciones automáticas de vencimiento, ' +
    'registro de auditoría por usuario, carga de documentos firmados del contrato y despliegue en un ' +
    'servidor con certificado.',
  ),
);

// ------------------------------------------------------------------ documento

const documento = new Document({
  creator: 'Gustavo Merchán',
  title: 'InmoGestión 360 — Documento técnico de la fase 2',
  description: 'Arquitectura, modelo de datos, reglas de negocio y evidencias de la segunda fase.',
  styles: {
    default: {
      document: { run: { font: 'Calibri', size: 21, color: '222222' } },
      title: {
        run: { font: 'Arial', size: 56, bold: true, color: TINTA },
        paragraph: { spacing: { before: 0, after: 240 }, keepNext: true },
      },
      heading1: {
        run: { font: 'Arial', size: 30, bold: true, color: VERDE },
        paragraph: { spacing: { before: 280, after: 160 }, keepNext: true },
      },
      heading2: {
        run: { font: 'Arial', size: 24, bold: true, color: TINTA },
        paragraph: { spacing: { before: 220, after: 120 }, keepNext: true },
      },
    },
  },
  numbering: {
    config: [
      {
        reference: 'vinhetas',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '•',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 420, hanging: 220 } } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: PAGINA.width, height: PAGINA.height, orientation: PageOrientation.PORTRAIT },
          margin: { top: MARGEN, bottom: MARGEN, left: MARGEN, right: MARGEN },
        },
      },
      children: hijos,
    },
  ],
});

await writeFile(SALIDA, await Packer.toBuffer(documento));
console.log(`Documento generado: ${SALIDA}`);
