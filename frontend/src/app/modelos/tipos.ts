/** Uniones de cadenas que reflejan exactamente los enums del backend. */

export type TipoInmueble = 'Casa' | 'Departamento' | 'Villa' | 'Local' | 'Oficina';
export type Modalidad = 'Venta' | 'Alquiler' | 'Ambas';
export type Disponibilidad = 'Disponible' | 'Reservado' | 'Alquilado' | 'Vendido' | 'En mantenimiento';
export type EstadoVisita = 'Programada' | 'Realizada' | 'Cancelada' | 'Reprogramada';
export type Acondicionamiento = 'Acondicionado' | 'Diáfano' | 'A reformar';
export type EstadoContrato = 'Pendiente' | 'Activo' | 'Finalizado' | 'Cancelado';
export type EstadoPago = 'Pendiente' | 'Parcial' | 'Pagado' | 'Vencido';
export type MetodoPago = 'Efectivo' | 'Transferencia' | 'Cheque' | 'Tarjeta';
export type RolUsuario = 'Administrador' | 'Agente' | 'Arrendatario';
export type EstadoArrendatario = 'Activo' | 'Inactivo';
export type TipoMovimientoGarantia = 'Recepción' | 'Descuento' | 'Devolución';

export const TIPOS_INMUEBLE: TipoInmueble[] = ['Casa', 'Departamento', 'Villa', 'Local', 'Oficina'];
export const MODALIDADES: Modalidad[] = ['Venta', 'Alquiler', 'Ambas'];
export const DISPONIBILIDADES: Disponibilidad[] = ['Disponible', 'Reservado', 'Alquilado', 'Vendido', 'En mantenimiento'];
export const ESTADOS_VISITA: EstadoVisita[] = ['Programada', 'Realizada', 'Cancelada', 'Reprogramada'];
export const ACONDICIONAMIENTOS: Acondicionamiento[] = ['Acondicionado', 'Diáfano', 'A reformar'];
export const ESTADOS_CONTRATO: EstadoContrato[] = ['Pendiente', 'Activo', 'Finalizado', 'Cancelado'];
export const ESTADOS_PAGO: EstadoPago[] = ['Pendiente', 'Parcial', 'Pagado', 'Vencido'];
export const METODOS_PAGO: MetodoPago[] = ['Efectivo', 'Transferencia', 'Cheque', 'Tarjeta'];
export const ROLES: RolUsuario[] = ['Administrador', 'Agente', 'Arrendatario'];

/** Tipos que no son locales comerciales piden habitaciones y baños. */
export const esVivienda = (tipo: TipoInmueble): boolean => tipo !== 'Local';
export const esVilla = (tipo: TipoInmueble): boolean => tipo === 'Villa';
export const esLocal = (tipo: TipoInmueble): boolean => tipo === 'Local';

/** Clase CSS del sello de estado, compartida por catálogo y tablas. */
export function claseSello(valor: string): string {
  const mapa: Record<string, string> = {
    Disponible: 'sello-disponible',
    Reservado: 'sello-reservado',
    Alquilado: 'sello-alquilado',
    Vendido: 'sello-vendido',
    'En mantenimiento': 'sello-mantenimiento',
    Activo: 'sello-disponible',
    Pendiente: 'sello-reservado',
    Finalizado: 'sello-alquilado',
    Cancelado: 'sello-vendido',
    Pagado: 'sello-disponible',
    Parcial: 'sello-reservado',
    Vencido: 'sello-vendido',
    Programada: 'sello-reservado',
    Realizada: 'sello-disponible',
    Reprogramada: 'sello-reservado',
    Inactivo: 'sello-vendido',
  };
  return mapa[valor] ?? 'sello-alquilado';
}
