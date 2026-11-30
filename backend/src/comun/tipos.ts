export enum TipoInmueble {
  CASA = 'Casa',
  DEPARTAMENTO = 'Departamento',
  VILLA = 'Villa',
  LOCAL = 'Local',
  OFICINA = 'Oficina',
}

export enum Modalidad {
  VENTA = 'Venta',
  ALQUILER = 'Alquiler',
  AMBAS = 'Ambas',
}

export enum Disponibilidad {
  DISPONIBLE = 'Disponible',
  RESERVADO = 'Reservado',
  ALQUILADO = 'Alquilado',
  VENDIDO = 'Vendido',
  EN_MANTENIMIENTO = 'En mantenimiento',
}

export enum EstadoVisita {
  PROGRAMADA = 'Programada',
  REALIZADA = 'Realizada',
  CANCELADA = 'Cancelada',
  REPROGRAMADA = 'Reprogramada',
}

export enum Acondicionamiento {
  ACONDICIONADO = 'Acondicionado',
  DIAFANO = 'Diáfano',
  A_REFORMAR = 'A reformar',
}

export enum EstadoContrato {
  PENDIENTE = 'Pendiente',
  ACTIVO = 'Activo',
  FINALIZADO = 'Finalizado',
  CANCELADO = 'Cancelado',
}

export enum EstadoPago {
  PENDIENTE = 'Pendiente',
  PARCIAL = 'Parcial',
  PAGADO = 'Pagado',
  VENCIDO = 'Vencido',
}

export enum MetodoPago {
  EFECTIVO = 'Efectivo',
  TRANSFERENCIA = 'Transferencia',
  CHEQUE = 'Cheque',
  TARJETA = 'Tarjeta',
}

export enum RolUsuario {
  ADMINISTRADOR = 'Administrador',
  AGENTE = 'Agente',
  ARRENDATARIO = 'Arrendatario',
}

export enum EstadoArrendatario {
  ACTIVO = 'Activo',
  INACTIVO = 'Inactivo',
}

export enum TipoMovimientoGarantia {
  RECEPCION = 'Recepción',
  DESCUENTO = 'Descuento',
  DEVOLUCION = 'Devolución',
}
