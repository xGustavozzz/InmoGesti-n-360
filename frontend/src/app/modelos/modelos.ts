import {
  Acondicionamiento, Disponibilidad, EstadoArrendatario, EstadoContrato, EstadoPago,
  EstadoVisita, MetodoPago, Modalidad, RolUsuario, TipoInmueble, TipoMovimientoGarantia,
} from './tipos';

/** Envoltura de todos los listados paginados de la API. */
export interface RespuestaPaginada<T> {
  datos: T[];
  total: number;
  pagina: number;
  limite: number;
  paginas: number;
}

export interface Oficina {
  id: number;
  nombre: string;
  canton: string;
  ciudad: string;
  direccion: string;
  telefono: string;
  activa: boolean;
}

export interface Persona {
  id: number;
  identificacion: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  email: string | null;
}

export interface Propietario extends Persona {
  direccion: string | null;
  inmueblesIds?: number[];
}

export interface Cliente extends Persona {
  visitasIds?: number[];
}

export interface Arrendatario extends Persona {
  direccion: string | null;
  ocupacion: string | null;
  referencias: string | null;
  estado: EstadoArrendatario;
  contratosIds?: number[];
}

export interface ImagenInmueble {
  id: number;
  url: string;
  nombreArchivo: string | null;
  esPrincipal: boolean;
  orden: number;
}

export interface Inmueble {
  id: number;
  referencia: string;
  tipo: TipoInmueble;
  superficieM2: number;
  direccion: string;
  ciudad: string;
  canton: string;
  zona: string;
  descripcion: string | null;
  disponibilidad: Disponibilidad;
  modalidad: Modalidad;
  precioVenta: number | null;
  precioAlquiler: number | null;
  habitaciones: number | null;
  banos: number | null;
  cocinas: number | null;
  parcelaM2: number | null;
  urbanizacion: string | null;
  equipamiento: string[] | null;
  numeroAccesos: number | null;
  acondicionamiento: Acondicionamiento | null;
  propietario: Propietario;
  oficinaResponsable: Oficina;
  oficinaLlaves: Oficina | null;
  imagenes: ImagenInmueble[];
}

export interface Visita {
  id: number;
  fecha: string;
  hora: string;
  estado: EstadoVisita;
  comentario: string | null;
  inmueble: Inmueble;
  cliente: Cliente;
}

export interface MovimientoGarantia {
  id: number;
  tipo: TipoMovimientoGarantia;
  valor: number;
  fecha: string;
  motivo: string | null;
}

export interface Garantia {
  id: number;
  valorRecibido: number;
  fechaRecepcion: string;
  totalDescuentos: number;
  totalDevuelto: number;
  saldoPorDevolver: number;
  movimientos?: MovimientoGarantia[];
  contrato?: Contrato;
}

export interface Pago {
  id: number;
  codigo: string;
  periodo: string;
  fechaVencimiento: string;
  fechaPago: string | null;
  valorMensual: number;
  abono: number;
  saldo: number;
  metodo: MetodoPago | null;
  comprobante: string | null;
  observaciones: string | null;
  estado: EstadoPago;
  contrato?: Contrato;
}

export interface Contrato {
  id: number;
  codigo: string;
  fechaInicio: string;
  fechaFin: string;
  canonMensual: number;
  valorGarantia: number;
  diaVencimiento: number;
  condiciones: string | null;
  observaciones: string | null;
  estado: EstadoContrato;
  inmueble: Inmueble;
  arrendatario: Arrendatario;
  propietario: Propietario;
  oficina: Oficina;
  pagos?: Pago[];
  garantia?: Garantia | null;
}

export interface Usuario {
  id: number;
  email: string;
  nombres: string;
  rol: RolUsuario;
  activo: boolean;
  arrendatario: Arrendatario | null;
}

export interface UsuarioAutenticado {
  id: number;
  email: string;
  nombres: string;
  rol: RolUsuario;
  arrendatarioId: number | null;
}

export interface RespuestaLogin {
  token: string;
  usuario: UsuarioAutenticado;
}

// ---------------------------------------------------------------- Panel

export interface Indicadores {
  inmuebles: number;
  disponibles: number;
  alquilados: number;
  en_venta: number;
  en_alquiler: number;
  propietarios: number;
  arrendatarios: number;
  clientes: number;
  oficinas_activas: number;
  visitas: number;
  visitas_proximas: number;
  contratos: number;
  contratos_activos: number;
  contratos_por_vencer: number;
  canon_mensual_vigente: number;
  cobrado_mes_actual: number;
  facturado_mes_actual: number;
  cartera_vencida: number;
  cuotas_vencidas: number;
  garantias_en_custodia: number;
  periodo_actual: string;
  tasa_ocupacion: number;
  tasa_cobranza_mes: number;
}

export interface Serie {
  etiqueta: string;
  valor: number;
}

export interface SerieIngresos extends Serie {
  facturado: number;
  por_cobrar: number;
}

export interface Graficos {
  porCiudad: Serie[];
  porTipo: Serie[];
  visitasPorEstado: Serie[];
  contratosPorEstado: Serie[];
  ingresosMensuales: SerieIngresos[];
  porOficina: Serie[];
}

export interface ResumenPanel {
  generadoEn: string;
  indicadores: Indicadores;
  graficos: Graficos;
}

// ------------------------------------------------------------ Consultas

/** Las consultas obligatorias devuelven filas con columnas variables. */
export interface ResultadoConsulta {
  consulta: string;
  total?: number;
  datos: Record<string, string | number | null>[];
  desde?: string;
  hasta?: string;
  hasta_?: string;
  saldoTotal?: number;
  totales?: { facturado: number; cobrado: number; porCobrar: number };
  inmueble?: Inmueble;
}

export interface EstadoCuenta {
  contratoId: number;
  cuotas: number;
  totalFacturado: number;
  totalCobrado: number;
  saldoTotal: number;
  cuotasEnMora: number;
  montoEnMora: number;
  porcentajeCobrado: number;
  pagos: Pago[];
}

export interface Disponibilidadrango {
  inmuebleId: number;
  referencia: string;
  desde: string;
  hasta: string;
  disponible: boolean;
  motivos: string[];
}
