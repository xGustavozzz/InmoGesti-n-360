import { EstadoContrato } from '../comun/tipos.js';

export interface ContratoSemilla {
  /** Índice sobre INMUEBLES */
  idxInmueble: number;
  /** Índice sobre ARRENDATARIOS */
  idxArrendatario: number;
  fechaInicio: string;
  fechaFin: string;
  canonMensual: number;
  diaVencimiento: number;
  estado: EstadoContrato;
  condiciones?: string;
  observaciones?: string;
}

/**
 * 20 contratos: 14 activos (uno por cada inmueble alquilado), 3 finalizados que
 * documentan el historial de arrendamientos de un mismo inmueble, 2 pendientes
 * de inicio y 1 cancelado. Las fechas se eligen para que las consultas
 * obligatorias (contratos por vencer, pagos vencidos, historial) devuelvan datos.
 */
export const CONTRATOS: ContratoSemilla[] = [
  // ---- Activos ----
  { idxInmueble: 1, idxArrendatario: 0, fechaInicio: '2026-02-01', fechaFin: '2027-01-31', canonMensual: 320, diaVencimiento: 5, estado: EstadoContrato.ACTIVO, condiciones: 'Incluye alícuota de condominio. Servicios básicos a cargo del arrendatario.' },
  { idxInmueble: 3, idxArrendatario: 3, fechaInicio: '2026-01-01', fechaFin: '2026-12-20', canonMensual: 450, diaVencimiento: 5, estado: EstadoContrato.ACTIVO, condiciones: 'Uso exclusivamente comercial. Rótulo sujeto a aprobación del propietario.' },
  { idxInmueble: 4, idxArrendatario: 14, fechaInicio: '2026-03-01', fechaFin: '2027-02-28', canonMensual: 600, diaVencimiento: 10, estado: EstadoContrato.ACTIVO, condiciones: 'Incluye mantenimiento de áreas comunes del edificio.' },
  { idxInmueble: 6, idxArrendatario: 1, fechaInicio: '2026-04-01', fechaFin: '2027-03-31', canonMensual: 480, diaVencimiento: 5, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 9, idxArrendatario: 6, fechaInicio: '2026-01-15', fechaFin: '2026-12-15', canonMensual: 350, diaVencimiento: 15, estado: EstadoContrato.ACTIVO, observaciones: 'La arrendataria entregó dos cheques posfechados como respaldo.' },
  { idxInmueble: 10, idxArrendatario: 2, fechaInicio: '2026-05-01', fechaFin: '2027-04-30', canonMensual: 280, diaVencimiento: 5, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 12, idxArrendatario: 10, fechaInicio: '2026-02-15', fechaFin: '2027-02-14', canonMensual: 550, diaVencimiento: 15, estado: EstadoContrato.ACTIVO, condiciones: 'Prohibido subarrendar. Mascotas permitidas con autorización escrita.' },
  { idxInmueble: 15, idxArrendatario: 4, fechaInicio: '2026-03-01', fechaFin: '2026-12-31', canonMensual: 520, diaVencimiento: 5, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 17, idxArrendatario: 12, fechaInicio: '2026-06-01', fechaFin: '2027-05-31', canonMensual: 600, diaVencimiento: 10, estado: EstadoContrato.ACTIVO, condiciones: 'Local destinado a cafetería. Adecuaciones a cargo de la arrendataria.' },
  { idxInmueble: 18, idxArrendatario: 5, fechaInicio: '2026-01-01', fechaFin: '2026-12-31', canonMensual: 300, diaVencimiento: 5, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 20, idxArrendatario: 3, fechaInicio: '2026-07-01', fechaFin: '2027-06-30', canonMensual: 1200, diaVencimiento: 5, estado: EstadoContrato.ACTIVO, condiciones: 'Incluye alícuota de urbanización y servicio de seguridad.' },
  { idxInmueble: 22, idxArrendatario: 13, fechaInicio: '2026-04-15', fechaFin: '2027-04-14', canonMensual: 290, diaVencimiento: 15, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 23, idxArrendatario: 7, fechaInicio: '2026-02-01', fechaFin: '2027-01-31', canonMensual: 430, diaVencimiento: 5, estado: EstadoContrato.ACTIVO },
  { idxInmueble: 24, idxArrendatario: 11, fechaInicio: '2026-01-01', fechaFin: '2026-12-31', canonMensual: 850, diaVencimiento: 10, estado: EstadoContrato.ACTIVO, condiciones: 'Incluye estacionamiento propio para 6 vehículos.' },

  // ---- Finalizados (historial del inmueble) ----
  { idxInmueble: 1, idxArrendatario: 8, fechaInicio: '2025-01-01', fechaFin: '2025-12-31', canonMensual: 300, diaVencimiento: 5, estado: EstadoContrato.FINALIZADO, observaciones: 'Contrato cumplido en su totalidad. Garantía devuelta sin descuentos.' },
  { idxInmueble: 9, idxArrendatario: 9, fechaInicio: '2025-02-01', fechaFin: '2025-12-31', canonMensual: 330, diaVencimiento: 5, estado: EstadoContrato.FINALIZADO, observaciones: 'Se descontó de la garantía la reparación de la puerta principal.' },
  { idxInmueble: 17, idxArrendatario: 7, fechaInicio: '2025-03-01', fechaFin: '2026-02-28', canonMensual: 560, diaVencimiento: 10, estado: EstadoContrato.FINALIZADO, observaciones: 'Terminación anticipada por mutuo acuerdo; quedó un canon impago.' },

  // ---- Pendientes de inicio ----
  { idxInmueble: 19, idxArrendatario: 5, fechaInicio: '2026-12-15', fechaFin: '2027-12-14', canonMensual: 270, diaVencimiento: 15, estado: EstadoContrato.PENDIENTE, observaciones: 'A la espera de la firma del garante.' },
  { idxInmueble: 21, idxArrendatario: 1, fechaInicio: '2026-12-20', fechaFin: '2027-12-19', canonMensual: 310, diaVencimiento: 5, estado: EstadoContrato.PENDIENTE, observaciones: 'Pendiente de entrega de llaves por la oficina de Machala Centro.' },

  // ---- Cancelado ----
  { idxInmueble: 16, idxArrendatario: 4, fechaInicio: '2026-09-01', fechaFin: '2027-08-31', canonMensual: 650, diaVencimiento: 5, estado: EstadoContrato.CANCELADO, observaciones: 'Cancelado antes de su inicio: el arrendatario no completó la garantía.' },
];

export interface VisitaSemilla {
  idxInmueble: number;
  idxCliente: number;
  fecha: string;
  hora: string;
  estado: 'Programada' | 'Realizada' | 'Cancelada';
  comentario?: string;
}

export const VISITAS: VisitaSemilla[] = [
  { idxInmueble: 0, idxCliente: 0, fecha: '2026-11-10', hora: '10:00:00', estado: 'Realizada', comentario: 'Le gustó la casa; evaluará financiamiento bancario.' },
  { idxInmueble: 0, idxCliente: 1, fecha: '2026-11-12', hora: '16:00:00', estado: 'Realizada', comentario: 'Considera el precio alto para la zona.' },
  { idxInmueble: 2, idxCliente: 2, fecha: '2026-11-14', hora: '09:00:00', estado: 'Realizada', comentario: 'Muy interesada en la piscina; pidió una segunda visita con su esposo.' },
  { idxInmueble: 2, idxCliente: 2, fecha: '2026-12-05', hora: '09:00:00', estado: 'Programada' },
  { idxInmueble: 5, idxCliente: 3, fecha: '2026-11-18', hora: '11:30:00', estado: 'Realizada', comentario: 'Dejó reserva; el inmueble pasó a estado Reservado.' },
  { idxInmueble: 7, idxCliente: 4, fecha: '2026-11-20', hora: '15:00:00', estado: 'Realizada', comentario: 'Busca algo más pequeño; se le ofrecerán otras opciones.' },
  { idxInmueble: 7, idxCliente: 5, fecha: '2026-11-21', hora: '10:00:00', estado: 'Cancelada', comentario: 'El cliente no pudo asistir.' },
  { idxInmueble: 7, idxCliente: 5, fecha: '2026-12-03', hora: '10:00:00', estado: 'Programada' },
  { idxInmueble: 8, idxCliente: 6, fecha: '2026-11-22', hora: '12:00:00', estado: 'Realizada', comentario: 'Le interesa para una ferretería; consultará permisos municipales.' },
  { idxInmueble: 13, idxCliente: 7, fecha: '2026-11-24', hora: '08:30:00', estado: 'Realizada', comentario: 'Muy interesado; solicitará crédito hipotecario.' },
  { idxInmueble: 13, idxCliente: 8, fecha: '2026-11-25', hora: '17:00:00', estado: 'Realizada', comentario: 'Visita informativa.' },
  { idxInmueble: 16, idxCliente: 9, fecha: '2026-11-26', hora: '10:30:00', estado: 'Realizada', comentario: 'Encantada con el terreno; pidió cotización de alquiler con opción a compra.' },
  { idxInmueble: 16, idxCliente: 10, fecha: '2026-12-02', hora: '14:00:00', estado: 'Programada' },
  { idxInmueble: 19, idxCliente: 11, fecha: '2026-11-27', hora: '09:30:00', estado: 'Realizada', comentario: 'Solicitó el contrato; se generó contrato pendiente de firma.' },
  { idxInmueble: 21, idxCliente: 0, fecha: '2026-11-28', hora: '11:00:00', estado: 'Realizada', comentario: 'Requiere la oficina para un estudio jurídico.' },
  { idxInmueble: 21, idxCliente: 3, fecha: '2026-12-04', hora: '16:30:00', estado: 'Programada' },
  { idxInmueble: 14, idxCliente: 4, fecha: '2026-11-29', hora: '13:00:00', estado: 'Cancelada', comentario: 'Cancelada: el local entró en mantenimiento.' },
  { idxInmueble: 11, idxCliente: 1, fecha: '2026-10-15', hora: '10:00:00', estado: 'Realizada', comentario: 'Cerró la compra del departamento.' },
  { idxInmueble: 13, idxCliente: 10, fecha: '2026-12-06', hora: '09:00:00', estado: 'Programada' },
  { idxInmueble: 8, idxCliente: 7, fecha: '2026-12-09', hora: '15:30:00', estado: 'Programada' },
];
