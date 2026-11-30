export type TipoInmueble = 'Casa' | 'Departamento' | 'Villa' | 'Local' | 'Oficina';

export type Modalidad = 'Venta' | 'Alquiler' | 'Ambas';

export type Disponibilidad = 'Disponible' | 'Reservado' | 'Alquilado' | 'Vendido';

export type EstadoVisita = 'Programada' | 'Realizada' | 'Cancelada' | 'Reprogramada';

export type Acondicionamiento = 'Acondicionado' | 'Diáfano' | 'A reformar';

export const TIPOS_INMUEBLE: TipoInmueble[] = ['Casa', 'Departamento', 'Villa', 'Local', 'Oficina'];
export const MODALIDADES: Modalidad[] = ['Venta', 'Alquiler', 'Ambas'];
export const DISPONIBILIDADES: Disponibilidad[] = ['Disponible', 'Reservado', 'Alquilado', 'Vendido'];
export const ESTADOS_VISITA: EstadoVisita[] = ['Programada', 'Realizada', 'Cancelada', 'Reprogramada'];
export const ACONDICIONAMIENTOS: Acondicionamiento[] = ['Acondicionado', 'Diáfano', 'A reformar'];
