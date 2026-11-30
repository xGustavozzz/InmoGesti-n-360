/** Envoltura estándar de los listados paginados de la API. */
export interface RespuestaPaginada<T> {
  datos: T[];
  total: number;
  pagina: number;
  limite: number;
  paginas: number;
}

export function paginar<T>(datos: T[], total: number, pagina: number, limite: number): RespuestaPaginada<T> {
  return { datos, total, pagina, limite, paginas: Math.max(1, Math.ceil(total / limite)) };
}

/**
 * Evita inyección por el parámetro `ordenarPor`: solo se acepta un campo
 * incluido explícitamente en la lista blanca de cada módulo.
 */
export function campoOrden(solicitado: string | undefined, permitidos: string[], predeterminado: string): string {
  return solicitado && permitidos.includes(solicitado) ? solicitado : predeterminado;
}
