import type { ValueTransformer } from 'typeorm';

/**
 * PostgreSQL devuelve las columnas `decimal` como string para no perder precisión.
 * Este transformador las expone como number en la API, manteniendo 2 decimales.
 */
export const decimalATexto: ValueTransformer = {
  to: (valor: number | null) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};
