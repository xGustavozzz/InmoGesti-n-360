import { Acondicionamiento } from './tipos';

/** Casa, Departamento, Oficina: datos básicos de distribución. */
export interface CaracteristicasResidencial {
  categoria: 'residencial';
  habitaciones: number;
  banos: number;
}

/** Villa: además de la distribución, requiere parcela y equipamiento. */
export interface CaracteristicasVilla {
  categoria: 'villa';
  habitaciones: number;
  banos: number;
  cocinas: number;
  parcelaM2: number;
  urbanizacion: string;
  equipamiento: string[];
}

/** Local comercial: accesos y condición de acondicionamiento. */
export interface CaracteristicasLocal {
  categoria: 'local';
  numeroAccesos: number;
  acondicionamiento: Acondicionamiento;
}

export type Caracteristicas = CaracteristicasResidencial | CaracteristicasVilla | CaracteristicasLocal;
