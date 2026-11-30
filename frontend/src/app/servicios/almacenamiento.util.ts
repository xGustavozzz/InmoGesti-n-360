const PREFIJO = 'inmogestion360.';

/** Lee una colección del localStorage; si no existe, la siembra con los datos iniciales. */
export function cargar<T>(clave: string, semilla: T[]): T[] {
  try {
    const crudo = localStorage.getItem(PREFIJO + clave);
    if (crudo) return JSON.parse(crudo) as T[];
  } catch (e) {
    console.warn(`No se pudo leer "${clave}" de localStorage`, e);
  }
  guardar(clave, semilla);
  return semilla;
}

export function guardar<T>(clave: string, datos: T[]): void {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(datos));
  } catch (e) {
    console.warn(`No se pudo guardar "${clave}" en localStorage`, e);
  }
}
