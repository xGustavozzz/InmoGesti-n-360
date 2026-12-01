/** Punto único de configuración del backend. */
export const SERVIDOR = 'http://localhost:3000';

export const API = `${SERVIDOR}/api`;

/** Las imágenes se sirven fuera del prefijo de la API. */
export function urlArchivo(ruta: string | null | undefined): string {
  if (!ruta) return '';
  return ruta.startsWith('http') ? ruta : `${SERVIDOR}${ruta}`;
}

/** Convierte un objeto de filtros en parámetros de consulta, omitiendo vacíos. */
export function aParametros(filtros: Record<string, unknown>): Record<string, string> {
  const parametros: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor === undefined || valor === null || valor === '') continue;
    parametros[clave] = String(valor);
  }
  return parametros;
}
