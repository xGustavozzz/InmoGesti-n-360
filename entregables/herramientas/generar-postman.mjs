/**
 * Construye la colección de Postman a partir del documento OpenAPI que publica
 * el backend en /api/docs-json, de modo que nunca se desincronice de la API.
 *
 * Uso (con el backend en ejecución): node generar-postman.mjs
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const SERVIDOR = process.env.API ?? 'http://localhost:3000';
const SALIDA = path.resolve(import.meta.dirname, '..', 'InmoGestion360.postman_collection.json');

const respuesta = await fetch(`${SERVIDOR}/api/docs-json`);
if (!respuesta.ok) {
  console.error(`No se pudo leer el OpenAPI (${respuesta.status}). ¿Está el backend en ejecución?`);
  process.exit(1);
}
const openapi = await respuesta.json();

/** Ejemplo de cuerpo a partir del esquema declarado en Swagger. */
function ejemploDeEsquema(esquema, componentes, profundidad = 0) {
  if (!esquema || profundidad > 4) return {};

  if (esquema.$ref) {
    const nombre = esquema.$ref.split('/').pop();
    return ejemploDeEsquema(componentes[nombre], componentes, profundidad + 1);
  }
  if (esquema.example !== undefined) return esquema.example;
  if (esquema.enum) return esquema.enum[0];

  switch (esquema.type) {
    case 'object': {
      const cuerpo = {};
      for (const [clave, valor] of Object.entries(esquema.properties ?? {})) {
        cuerpo[clave] = ejemploDeEsquema(valor, componentes, profundidad + 1);
      }
      return cuerpo;
    }
    case 'array':
      return [ejemploDeEsquema(esquema.items, componentes, profundidad + 1)];
    case 'integer':
    case 'number':
      return 0;
    case 'boolean':
      return false;
    default:
      return '';
  }
}

const componentes = openapi.components?.schemas ?? {};
const carpetas = new Map();

for (const [ruta, metodos] of Object.entries(openapi.paths)) {
  for (const [metodo, operacion] of Object.entries(metodos)) {
    const etiqueta = operacion.tags?.[0] ?? 'General';
    if (!carpetas.has(etiqueta)) carpetas.set(etiqueta, []);

    // Los parámetros de ruta de Swagger ({id}) pasan a variables de Postman (:id).
    const segmentos = ruta.replace(/^\//, '').split('/').map((s) => s.replace(/^\{(.+)\}$/, ':$1'));

    const consulta = (operacion.parameters ?? [])
      .filter((p) => p.in === 'query')
      .map((p) => ({
        key: p.name,
        value: p.schema?.example !== undefined ? String(p.schema.example) : '',
        description: p.description ?? '',
        disabled: !p.required,
      }));

    const variables = (operacion.parameters ?? [])
      .filter((p) => p.in === 'path')
      .map((p) => ({ key: p.name, value: '1', description: p.description ?? '' }));

    const peticion = {
      method: metodo.toUpperCase(),
      header: [],
      url: {
        raw: `{{servidor}}${ruta.replace(/\{(.+?)\}/g, ':$1')}`,
        host: ['{{servidor}}'],
        path: segmentos,
        ...(consulta.length > 0 ? { query: consulta } : {}),
        ...(variables.length > 0 ? { variable: variables } : {}),
      },
      description: operacion.description ?? '',
    };

    const esquemaCuerpo = operacion.requestBody?.content?.['application/json']?.schema;
    if (esquemaCuerpo) {
      peticion.header.push({ key: 'Content-Type', value: 'application/json' });
      peticion.body = {
        mode: 'raw',
        raw: JSON.stringify(ejemploDeEsquema(esquemaCuerpo, componentes), null, 2),
        options: { raw: { language: 'json' } },
      };
    }
    if (operacion.requestBody?.content?.['multipart/form-data']) {
      peticion.body = { mode: 'formdata', formdata: [{ key: 'archivo', type: 'file', src: [] }] };
    }

    const elemento = { name: operacion.summary ?? `${metodo.toUpperCase()} ${ruta}`, request: peticion };

    // El login guarda el token en una variable para el resto de la colección.
    if (ruta.endsWith('/auth/login')) {
      elemento.event = [
        {
          listen: 'test',
          script: {
            type: 'text/javascript',
            exec: [
              'const datos = pm.response.json();',
              'pm.collectionVariables.set("token", datos.token);',
              'pm.test("Devuelve un token", () => pm.expect(datos.token).to.be.a("string"));',
            ],
          },
        },
      ];
    }

    carpetas.get(etiqueta).push(elemento);
  }
}

const coleccion = {
  info: {
    name: 'InmoGestión 360 — API',
    description:
      'Colección generada desde el documento OpenAPI del backend.\n\n' +
      'Cómo usarla:\n' +
      '1. Ejecute «Iniciar sesión y obtener el token JWT» en la carpeta Autenticación. ' +
      'El token se guarda solo en la variable {{token}}.\n' +
      '2. El resto de peticiones ya lo envían como Bearer heredado de la colección.\n\n' +
      'Cuentas de prueba (contraseña Inmo.2026): admin@inmogestion360.ec (Administrador), ' +
      'agente.machala@inmogestion360.ec (Agente), andrea.mendoza@correo.com (Arrendatario).',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{token}}', type: 'string' }] },
  variable: [
    { key: 'servidor', value: SERVIDOR, type: 'string' },
    { key: 'token', value: '', type: 'string' },
  ],
  item: [...carpetas.entries()].map(([nombre, peticiones]) => ({ name: nombre, item: peticiones })),
};

await writeFile(SALIDA, JSON.stringify(coleccion, null, 2), 'utf8');

const total = [...carpetas.values()].reduce((suma, lista) => suma + lista.length, 0);
console.log(`Colección generada: ${total} peticiones en ${carpetas.size} carpetas.`);
console.log(`  ${SALIDA}`);
