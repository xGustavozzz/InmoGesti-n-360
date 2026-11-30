/** Utilidades de fechas en formato ISO corto (YYYY-MM-DD) usadas por contratos y pagos. */

const dos = (n: number) => String(n).padStart(2, '0');

export function hoyIso(): string {
  const f = new Date();
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
}

export function periodoActual(): string {
  return hoyIso().slice(0, 7);
}

/** Períodos 'YYYY-MM' entre dos fechas ISO, inclusive. */
export function periodosEntre(desde: string, hasta: string): string[] {
  const [aIni, mIni] = desde.split('-').map(Number);
  const [aFin, mFin] = hasta.split('-').map(Number);
  const periodos: string[] = [];
  let anio = aIni;
  let mes = mIni;
  while (anio < aFin || (anio === aFin && mes <= mFin)) {
    periodos.push(`${anio}-${dos(mes)}`);
    mes += 1;
    if (mes > 12) { mes = 1; anio += 1; }
  }
  return periodos;
}

/** Día de vencimiento acotado al último día del mes (evita el 31 de febrero). */
export function vencimientoDelPeriodo(periodo: string, dia: number): string {
  const [anio, mes] = periodo.split('-').map(Number);
  const ultimo = new Date(anio, mes, 0).getDate();
  return `${periodo}-${dos(Math.min(dia, ultimo))}`;
}

export function sumarDias(fechaIso: string, dias: number): string {
  const f = new Date(`${fechaIso}T00:00:00`);
  f.setDate(f.getDate() + dias);
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
}

/** Redondeo a dos decimales para no arrastrar errores de coma flotante en dinero. */
export function dinero(valor: number): number {
  return Math.round(valor * 100) / 100;
}
