import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';

import { ConsultasService } from '../servicios/panel.service';
import { ResultadoConsulta } from '../modelos/modelos';

export interface DefinicionConsulta {
  clave: string;
  numero: number;
  titulo: string;
  descripcion: string;
  /** Columnas que se muestran, en orden, con su encabezado legible. */
  columnas: { campo: string; encabezado: string; dinero?: boolean }[];
  parametros?: ('ciudad' | 'precios' | 'dias' | 'rango' | 'inmueble')[];
}

/** Las diez consultas obligatorias, descritas una sola vez. */
export const CONSULTAS: DefinicionConsulta[] = [
  {
    clave: 'casas-disponibles', numero: 1,
    titulo: 'Casas disponibles por ciudad y rango de precios',
    descripcion: 'Casas en estado Disponible, filtradas por ciudad y por un intervalo de precio definido por el usuario.',
    parametros: ['ciudad', 'precios'],
    columnas: [
      { campo: 'referencia', encabezado: 'Referencia' },
      { campo: 'ciudad', encabezado: 'Ciudad' },
      { campo: 'zona', encabezado: 'Zona' },
      { campo: 'superficie_m2', encabezado: 'Superficie m²' },
      { campo: 'habitaciones', encabezado: 'Hab.' },
      { campo: 'banos', encabezado: 'Baños' },
      { campo: 'precio_venta', encabezado: 'Precio venta', dinero: true },
      { campo: 'propietario', encabezado: 'Propietario' },
    ],
  },
  {
    clave: 'inmuebles-alquilados', numero: 2,
    titulo: 'Inmuebles actualmente alquilados',
    descripcion: 'Inmuebles con un contrato activo, con su arrendatario y el canon vigente.',
    columnas: [
      { campo: 'referencia', encabezado: 'Inmueble' },
      { campo: 'tipo', encabezado: 'Tipo' },
      { campo: 'ciudad', encabezado: 'Ciudad' },
      { campo: 'contrato', encabezado: 'Contrato' },
      { campo: 'inicio', encabezado: 'Inicio' },
      { campo: 'fin', encabezado: 'Fin' },
      { campo: 'canon_mensual', encabezado: 'Canon', dinero: true },
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
    ],
  },
  {
    clave: 'contratos-por-vencer', numero: 3,
    titulo: 'Contratos que vencerán en los próximos 30 días',
    descripcion: 'Contratos activos cuya fecha de fin cae dentro del plazo indicado, con los días que restan.',
    parametros: ['dias'],
    columnas: [
      { campo: 'codigo', encabezado: 'Contrato' },
      { campo: 'inmueble', encabezado: 'Inmueble' },
      { campo: 'fin', encabezado: 'Vence' },
      { campo: 'dias_restantes', encabezado: 'Días' },
      { campo: 'canon_mensual', encabezado: 'Canon', dinero: true },
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
      { campo: 'telefono', encabezado: 'Teléfono' },
    ],
  },
  {
    clave: 'arrendatarios-con-mora', numero: 4,
    titulo: 'Arrendatarios con pagos vencidos',
    descripcion: 'Arrendatarios con cuotas cuyo vencimiento ya pasó y aún tienen saldo, con la deuda acumulada.',
    columnas: [
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
      { campo: 'identificacion', encabezado: 'Identificación' },
      { campo: 'telefono', encabezado: 'Teléfono' },
      { campo: 'cuotas_vencidas', encabezado: 'Cuotas' },
      { campo: 'deuda_total', encabezado: 'Deuda', dinero: true },
      { campo: 'vencimiento_mas_antiguo', encabezado: 'Desde' },
      { campo: 'dias_de_atraso', encabezado: 'Atraso (días)' },
    ],
  },
  {
    clave: 'ingresos-por-periodo', numero: 5,
    titulo: 'Ingresos por período',
    descripcion: 'Comparación mes a mes de lo facturado frente a lo efectivamente cobrado.',
    parametros: ['rango'],
    columnas: [
      { campo: 'periodo', encabezado: 'Período' },
      { campo: 'cuotas', encabezado: 'Cuotas' },
      { campo: 'facturado', encabezado: 'Facturado', dinero: true },
      { campo: 'cobrado', encabezado: 'Cobrado', dinero: true },
      { campo: 'por_cobrar', encabezado: 'Por cobrar', dinero: true },
      { campo: 'porcentaje_cobrado', encabezado: '% cobrado' },
    ],
  },
  {
    clave: 'historial-inmueble', numero: 6,
    titulo: 'Historial de alquileres por inmueble',
    descripcion: 'Todos los contratos de un inmueble, del más reciente al más antiguo, con su cobranza.',
    parametros: ['inmueble'],
    columnas: [
      { campo: 'codigo', encabezado: 'Contrato' },
      { campo: 'estado', encabezado: 'Estado' },
      { campo: 'inicio', encabezado: 'Inicio' },
      { campo: 'fin', encabezado: 'Fin' },
      { campo: 'dias', encabezado: 'Días' },
      { campo: 'canon_mensual', encabezado: 'Canon', dinero: true },
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
      { campo: 'total_cobrado', encabezado: 'Cobrado', dinero: true },
      { campo: 'saldo_pendiente', encabezado: 'Saldo', dinero: true },
    ],
  },
  {
    clave: 'oficinas-por-contratos', numero: 7,
    titulo: 'Oficinas con mayor número de contratos activos',
    descripcion: 'Ranking de oficinas por contratos activos, con el canon mensual que gestionan.',
    columnas: [
      { campo: 'nombre', encabezado: 'Oficina' },
      { campo: 'canton', encabezado: 'Cantón' },
      { campo: 'contratos_activos', encabezado: 'Activos' },
      { campo: 'contratos_totales', encabezado: 'Históricos' },
      { campo: 'inmuebles_a_cargo', encabezado: 'Inmuebles' },
      { campo: 'canon_mensual_gestionado', encabezado: 'Canon gestionado', dinero: true },
    ],
  },
  {
    clave: 'pagos-pendientes-por-arrendatario', numero: 8,
    titulo: 'Pagos pendientes por arrendatario',
    descripcion: 'Saldo total por arrendatario, distinguiendo las cuotas ya vencidas de las que aún no vencen.',
    columnas: [
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
      { campo: 'identificacion', encabezado: 'Identificación' },
      { campo: 'cuotas_con_saldo', encabezado: 'Con saldo' },
      { campo: 'cuotas_vencidas', encabezado: 'Vencidas' },
      { campo: 'saldo_total', encabezado: 'Saldo', dinero: true },
      { campo: 'proximo_vencimiento', encabezado: 'Vence' },
    ],
  },
  {
    clave: 'mayor-ocupacion', numero: 9,
    titulo: 'Inmuebles con mayor ocupación durante un período',
    descripcion: 'Días que cada inmueble estuvo bajo contrato dentro del rango, recortando los contratos a sus límites.',
    parametros: ['rango'],
    columnas: [
      { campo: 'referencia', encabezado: 'Inmueble' },
      { campo: 'tipo', encabezado: 'Tipo' },
      { campo: 'ciudad', encabezado: 'Ciudad' },
      { campo: 'contratos', encabezado: 'Contratos' },
      { campo: 'dias_ocupados', encabezado: 'Días ocupados' },
      { campo: 'dias_del_periodo', encabezado: 'Días del período' },
      { campo: 'porcentaje_ocupacion', encabezado: '% ocupación' },
    ],
  },
  {
    clave: 'garantias-pendientes', numero: 10,
    titulo: 'Garantías pendientes de devolución',
    descripcion: 'Garantías con saldo en custodia; primero las de contratos ya terminados.',
    columnas: [
      { campo: 'contrato', encabezado: 'Contrato' },
      { campo: 'inmueble', encabezado: 'Inmueble' },
      { campo: 'arrendatario', encabezado: 'Arrendatario' },
      { campo: 'valor_recibido', encabezado: 'Recibido', dinero: true },
      { campo: 'total_descuentos', encabezado: 'Descuentos', dinero: true },
      { campo: 'total_devuelto', encabezado: 'Devuelto', dinero: true },
      { campo: 'saldo_por_devolver', encabezado: 'Saldo', dinero: true },
      { campo: 'situacion', encabezado: 'Situación' },
    ],
  },
];

export interface ParametrosConsulta {
  ciudad?: string;
  precioMin?: number;
  precioMax?: number;
  dias?: number;
  desde?: string;
  hasta?: string;
  inmuebleId?: number;
}

@Injectable({ providedIn: 'root' })
export class ConsultasController {
  private readonly servicio = inject(ConsultasService);

  readonly definiciones = CONSULTAS;
  readonly resultado = signal<ResultadoConsulta | null>(null);
  readonly activa = signal<DefinicionConsulta | null>(null);
  readonly cargando = signal(false);

  ejecutar(definicion: DefinicionConsulta, parametros: ParametrosConsulta): void {
    this.activa.set(definicion);
    this.cargando.set(true);
    this.resultado.set(null);

    this.peticion(definicion, parametros).subscribe({
      next: (datos) => {
        this.resultado.set(datos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  private peticion(definicion: DefinicionConsulta, p: ParametrosConsulta): Observable<ResultadoConsulta> {
    switch (definicion.clave) {
      case 'casas-disponibles':
        return this.servicio.casasDisponibles({ ciudad: p.ciudad, precioMin: p.precioMin, precioMax: p.precioMax });
      case 'inmuebles-alquilados':
        return this.servicio.inmueblesAlquilados();
      case 'contratos-por-vencer':
        return this.servicio.contratosPorVencer(p.dias ?? 30);
      case 'arrendatarios-con-mora':
        return this.servicio.arrendatariosConMora();
      case 'ingresos-por-periodo':
        return this.servicio.ingresosPorPeriodo({ desde: p.desde, hasta: p.hasta });
      case 'historial-inmueble':
        return this.servicio.historialInmueble(p.inmuebleId ?? 1);
      case 'oficinas-por-contratos':
        return this.servicio.oficinasPorContratos();
      case 'pagos-pendientes-por-arrendatario':
        return this.servicio.pagosPendientesPorArrendatario();
      case 'mayor-ocupacion':
        return this.servicio.mayorOcupacion({ desde: p.desde, hasta: p.hasta });
      default:
        return this.servicio.garantiasPendientes();
    }
  }
}
