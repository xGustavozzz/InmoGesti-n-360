import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { hash as hashBcrypt } from 'bcryptjs';

import {
  Disponibilidad,
  EstadoContrato,
  EstadoPago,
  EstadoVisita,
  MetodoPago,
  RolUsuario,
  TipoMovimientoGarantia,
} from '../comun/tipos.js';

import { Oficina } from '../oficinas/entities/oficina.entity.js';
import { Propietario } from '../propietarios/entities/propietario.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Arrendatario } from '../arrendatarios/entities/arrendatario.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { ImagenInmueble } from '../inmuebles/entities/imagen-inmueble.entity.js';
import { Visita } from '../visitas/entities/visita.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { Pago } from '../pagos/entities/pago.entity.js';
import { Garantia } from '../garantias/entities/garantia.entity.js';
import { MovimientoGarantia } from '../garantias/entities/movimiento-garantia.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

import { ARRENDATARIOS, CLIENTES, INMUEBLES, OFICINAS, PROPIETARIOS } from './datos.js';
import { CONTRATOS, VISITAS } from './contratos.datos.js';
import { generarImagenes } from './imagenes-demo.js';
import { RUTA_PUBLICA } from '../inmuebles/imagenes.config.js';

/** Fecha de referencia del seed: define qué períodos ya vencieron. */
const HOY = new Date();

const dos = (n: number) => String(n).padStart(2, '0');

/** Devuelve los períodos 'YYYY-MM' comprendidos entre dos fechas ISO, inclusive. */
function periodosEntre(desde: string, hasta: string): string[] {
  const [aIni, mIni] = desde.split('-').map(Number);
  const [aFin, mFin] = hasta.split('-').map(Number);
  const periodos: string[] = [];
  let anio = aIni;
  let mes = mIni;
  while (anio < aFin || (anio === aFin && mes <= mFin)) {
    periodos.push(`${anio}-${dos(mes)}`);
    mes += 1;
    if (mes > 12) {
      mes = 1;
      anio += 1;
    }
  }
  return periodos;
}

/** Último día del mes, para no generar vencimientos inválidos (p. ej. 31 de febrero). */
function diaValido(periodo: string, dia: number): string {
  const [anio, mes] = periodo.split('-').map(Number);
  const ultimo = new Date(anio, mes, 0).getDate();
  return `${periodo}-${dos(Math.min(dia, ultimo))}`;
}

function restarDias(fechaIso: string, dias: number): string {
  const f = new Date(`${fechaIso}T00:00:00`);
  f.setDate(f.getDate() - dias);
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
}

const METODOS = [MetodoPago.TRANSFERENCIA, MetodoPago.EFECTIVO, MetodoPago.TARJETA, MetodoPago.CHEQUE];

@Injectable()
export class SeedService {
  private readonly log = new Logger('Seed');

  constructor(private readonly dataSource: DataSource) {}

  async ejecutar(): Promise<void> {
    await this.limpiar();

    const oficinas = await this.crearOficinas();
    const propietarios = await this.crearPropietarios();
    const clientes = await this.crearClientes();
    const arrendatarios = await this.crearArrendatarios();
    const inmuebles = await this.crearInmuebles(propietarios, oficinas);
    await this.crearVisitas(inmuebles, clientes);
    const contratos = await this.crearContratos(inmuebles, arrendatarios);
    await this.crearPagos(contratos);
    await this.crearGarantias(contratos);
    await this.crearUsuarios(arrendatarios);

    await this.resumen();
  }

  /** Vacía las tablas respetando las dependencias y reinicia los contadores. */
  private async limpiar(): Promise<void> {
    const tablas = [
      'movimientos_garantia', 'garantias', 'pagos', 'contratos', 'visitas',
      'imagenes_inmueble', 'inmuebles', 'usuarios', 'arrendatarios',
      'clientes', 'propietarios', 'oficinas',
    ];
    await this.dataSource.query(`TRUNCATE TABLE ${tablas.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`);
    this.log.log('Tablas vaciadas');
  }

  private async crearOficinas(): Promise<Oficina[]> {
    const repo = this.dataSource.getRepository(Oficina);
    const oficinas = await repo.save(OFICINAS.map((o) => repo.create({ ...o, activa: true })));
    this.log.log(`${oficinas.length} oficinas`);
    return oficinas;
  }

  private async crearPropietarios(): Promise<Propietario[]> {
    const repo = this.dataSource.getRepository(Propietario);
    const propietarios = await repo.save(PROPIETARIOS.map((p) => repo.create(p)));
    this.log.log(`${propietarios.length} propietarios`);
    return propietarios;
  }

  private async crearClientes(): Promise<Cliente[]> {
    const repo = this.dataSource.getRepository(Cliente);
    const clientes = await repo.save(CLIENTES.map((c) => repo.create(c)));
    this.log.log(`${clientes.length} clientes`);
    return clientes;
  }

  private async crearArrendatarios(): Promise<Arrendatario[]> {
    const repo = this.dataSource.getRepository(Arrendatario);
    const arrendatarios = await repo.save(ARRENDATARIOS.map((a) => repo.create(a)));
    this.log.log(`${arrendatarios.length} arrendatarios`);
    return arrendatarios;
  }

  private async crearInmuebles(propietarios: Propietario[], oficinas: Oficina[]): Promise<Inmueble[]> {
    const repo = this.dataSource.getRepository(Inmueble);
    const repoImg = this.dataSource.getRepository(ImagenInmueble);
    const creados: Inmueble[] = [];

    for (const semilla of INMUEBLES) {
      const { idxPropietario, idxOficina, idxOficinaLlaves, ...campos } = semilla;
      const inmueble = await repo.save(
        repo.create({
          ...campos,
          habitaciones: campos.habitaciones ?? null,
          banos: campos.banos ?? null,
          cocinas: campos.cocinas ?? null,
          parcelaM2: campos.parcelaM2 ?? null,
          urbanizacion: campos.urbanizacion ?? null,
          equipamiento: campos.equipamiento ?? null,
          numeroAccesos: campos.numeroAccesos ?? null,
          acondicionamiento: campos.acondicionamiento ?? null,
          propietario: propietarios[idxPropietario],
          oficinaResponsable: oficinas[idxOficina],
          oficinaLlaves: idxOficinaLlaves === null ? null : oficinas[idxOficinaLlaves],
        }),
      );

      // Dos imágenes por inmueble, escritas realmente en la carpeta de subidas
      // para que el catálogo no muestre fotografías roscas.
      const imagenes = await generarImagenes(semilla.referencia, semilla.tipo, semilla.ciudad);
      await repoImg.save(
        imagenes.map((img) =>
          repoImg.create({
            inmueble,
            url: `${RUTA_PUBLICA}/${img.nombreArchivo}`,
            nombreArchivo: img.nombreArchivo,
            esPrincipal: img.esPrincipal,
            orden: img.orden,
          }),
        ),
      );

      creados.push(inmueble);
    }

    this.log.log(`${creados.length} inmuebles (con ${creados.length * 2} imágenes)`);
    return creados;
  }

  private async crearVisitas(inmuebles: Inmueble[], clientes: Cliente[]): Promise<void> {
    const repo = this.dataSource.getRepository(Visita);
    const visitas = VISITAS.map((v) =>
      repo.create({
        fecha: v.fecha,
        hora: v.hora,
        estado: v.estado as EstadoVisita,
        comentario: v.comentario ?? null,
        inmueble: inmuebles[v.idxInmueble],
        cliente: clientes[v.idxCliente],
      }),
    );
    await repo.save(visitas);
    this.log.log(`${visitas.length} visitas`);
  }

  private async crearContratos(inmuebles: Inmueble[], arrendatarios: Arrendatario[]): Promise<Contrato[]> {
    const repo = this.dataSource.getRepository(Contrato);
    const creados: Contrato[] = [];

    for (let i = 0; i < CONTRATOS.length; i += 1) {
      const semilla = CONTRATOS[i];
      const inmueble = inmuebles[semilla.idxInmueble];
      const contrato = await repo.save(
        repo.create({
          codigo: `CTR-${dos(Math.floor((i + 1) / 100))}${dos((i + 1) % 100)}`,
          fechaInicio: semilla.fechaInicio,
          fechaFin: semilla.fechaFin,
          canonMensual: semilla.canonMensual,
          valorGarantia: semilla.estado === EstadoContrato.CANCELADO ? 0 : semilla.canonMensual,
          diaVencimiento: semilla.diaVencimiento,
          condiciones: semilla.condiciones ?? null,
          observaciones: semilla.observaciones ?? null,
          estado: semilla.estado,
          inmueble,
          arrendatario: arrendatarios[semilla.idxArrendatario],
          propietario: inmueble.propietario,
          oficina: inmueble.oficinaResponsable,
        }),
      );
      creados.push(contrato);
    }

    // Coherencia: todo inmueble con contrato activo queda Alquilado.
    const repoInmueble = this.dataSource.getRepository(Inmueble);
    for (const contrato of creados.filter((c) => c.estado === EstadoContrato.ACTIVO)) {
      await repoInmueble.update(contrato.inmueble.id, { disponibilidad: Disponibilidad.ALQUILADO });
    }

    this.log.log(`${creados.length} contratos`);
    return creados;
  }

  /**
   * Plan de pagos mensual por contrato. Los períodos ya cumplidos se marcan
   * como Pagado, salvo algunos Parcial/Vencido para alimentar los reportes.
   */
  private async crearPagos(contratos: Contrato[]): Promise<void> {
    const repo = this.dataSource.getRepository(Pago);
    const periodoActual = `${HOY.getFullYear()}-${dos(HOY.getMonth() + 1)}`;
    const fechaHoy = `${HOY.getFullYear()}-${dos(HOY.getMonth() + 1)}-${dos(HOY.getDate())}`;
    const pagos: Pago[] = [];
    let secuencia = 0;

    for (const contrato of contratos) {
      if (contrato.estado === EstadoContrato.PENDIENTE || contrato.estado === EstadoContrato.CANCELADO) continue;

      const todos = periodosEntre(contrato.fechaInicio, contrato.fechaFin);
      const periodos =
        contrato.estado === EstadoContrato.ACTIVO ? todos.filter((p) => p <= periodoActual) : todos;

      // Uno de cada cuatro contratos arrastra cuotas impagas.
      const moroso = contrato.id % 4 === 0;

      periodos.forEach((periodo, indice) => {
        secuencia += 1;
        const fechaVencimiento = diaValido(periodo, contrato.diaVencimiento);
        // Exigible cuando su día de vencimiento ya pasó, no cuando pasó el mes:
        // así el mes en curso también muestra cobranza y no aparece en 0 %.
        const exigible = fechaVencimiento < fechaHoy;

        // La mora se concentra en unos pocos contratos, como ocurre en la
        // realidad, en vez de repartir cuotas impagas por toda la cartera.
        let estado = EstadoPago.PAGADO;
        if (!exigible) estado = EstadoPago.PENDIENTE;
        else if (!moroso) estado = EstadoPago.PAGADO;
        else if (indice % 3 === 0) estado = EstadoPago.VENCIDO;
        else if (indice % 3 === 1) estado = EstadoPago.PARCIAL;

        const abono =
          estado === EstadoPago.PAGADO ? contrato.canonMensual
            : estado === EstadoPago.PARCIAL ? Math.round(contrato.canonMensual * 0.5 * 100) / 100
              : 0;

        pagos.push(
          repo.create({
            codigo: `PAG-${String(secuencia).padStart(6, '0')}`,
            periodo,
            fechaVencimiento,
            fechaPago: estado === EstadoPago.PAGADO ? restarDias(fechaVencimiento, 2)
              : estado === EstadoPago.PARCIAL ? fechaVencimiento : null,
            valorMensual: contrato.canonMensual,
            abono,
            saldo: Math.round((contrato.canonMensual - abono) * 100) / 100,
            metodo: abono > 0 ? METODOS[indice % METODOS.length] : null,
            comprobante: abono > 0 ? `CMP-${String(secuencia).padStart(6, '0')}` : null,
            observaciones: estado === EstadoPago.PARCIAL ? 'Abono parcial; saldo comprometido para el mes siguiente.'
              : estado === EstadoPago.VENCIDO ? 'Canon vencido; notificado al arrendatario.' : null,
            estado,
            contrato,
          }),
        );
      });
    }

    await repo.save(pagos, { chunk: 100 });
    this.log.log(`${pagos.length} pagos`);
  }

  /** Garantía por contrato con movimientos; los finalizados ya tienen devolución. */
  private async crearGarantias(contratos: Contrato[]): Promise<void> {
    const repo = this.dataSource.getRepository(Garantia);
    const repoMov = this.dataSource.getRepository(MovimientoGarantia);
    let total = 0;
    let movimientos = 0;

    for (const contrato of contratos) {
      if (contrato.valorGarantia <= 0 || contrato.estado === EstadoContrato.PENDIENTE) continue;

      const finalizado = contrato.estado === EstadoContrato.FINALIZADO;
      const descuento = finalizado && contrato.id % 2 === 0 ? Math.round(contrato.valorGarantia * 0.25 * 100) / 100 : 0;
      const devuelto = finalizado ? contrato.valorGarantia - descuento : 0;

      const garantia = await repo.save(
        repo.create({
          contrato,
          valorRecibido: contrato.valorGarantia,
          fechaRecepcion: contrato.fechaInicio,
          totalDescuentos: descuento,
          totalDevuelto: devuelto,
          saldoPorDevolver: Math.round((contrato.valorGarantia - descuento - devuelto) * 100) / 100,
        }),
      );
      total += 1;

      const movs = [
        repoMov.create({
          garantia,
          tipo: TipoMovimientoGarantia.RECEPCION,
          valor: contrato.valorGarantia,
          fecha: contrato.fechaInicio,
          motivo: 'Recepción de la garantía al firmar el contrato.',
        }),
      ];
      if (descuento > 0) {
        movs.push(
          repoMov.create({
            garantia,
            tipo: TipoMovimientoGarantia.DESCUENTO,
            valor: descuento,
            fecha: contrato.fechaFin,
            motivo: 'Descuento por reparaciones pendientes al entregar el inmueble.',
          }),
        );
      }
      if (devuelto > 0) {
        movs.push(
          repoMov.create({
            garantia,
            tipo: TipoMovimientoGarantia.DEVOLUCION,
            valor: devuelto,
            fecha: contrato.fechaFin,
            motivo: 'Devolución del saldo de la garantía al arrendatario.',
          }),
        );
      }
      await repoMov.save(movs);
      movimientos += movs.length;
    }

    this.log.log(`${total} garantías (${movimientos} movimientos)`);
  }

  /** 6 usuarios: 1 administrador, 2 agentes y 3 arrendatarios vinculados a su ficha. */
  private async crearUsuarios(arrendatarios: Arrendatario[]): Promise<void> {
    const repo = this.dataSource.getRepository(Usuario);
    const hash = await hashBcrypt('Inmo.2026', 10);

    const usuarios = [
      repo.create({ email: 'admin@inmogestion360.ec', nombres: 'Gustavo Merchán', rol: RolUsuario.ADMINISTRADOR, passwordHash: hash, arrendatario: null }),
      repo.create({ email: 'agente.machala@inmogestion360.ec', nombres: 'Lorena Castillo', rol: RolUsuario.AGENTE, passwordHash: hash, arrendatario: null }),
      repo.create({ email: 'agente.guayaquil@inmogestion360.ec', nombres: 'Iván Salinas', rol: RolUsuario.AGENTE, passwordHash: hash, arrendatario: null }),
      repo.create({ email: 'andrea.mendoza@correo.com', nombres: 'Andrea Carolina Mendoza', rol: RolUsuario.ARRENDATARIO, passwordHash: hash, arrendatario: arrendatarios[0] }),
      repo.create({ email: 'bryan.zambrano@correo.com', nombres: 'Bryan Alexander Zambrano', rol: RolUsuario.ARRENDATARIO, passwordHash: hash, arrendatario: arrendatarios[1] }),
      repo.create({ email: 'karla.aguilar@correo.com', nombres: 'Karla Michelle Aguilar', rol: RolUsuario.ARRENDATARIO, passwordHash: hash, arrendatario: arrendatarios[2] }),
    ];

    await repo.save(usuarios);
    this.log.log(`${usuarios.length} usuarios (contraseña común: Inmo.2026)`);
  }

  private async resumen(): Promise<void> {
    const filas = await this.dataSource.query(`
      SELECT 'oficinas' AS tabla, COUNT(*)::int AS registros FROM oficinas
      UNION ALL SELECT 'propietarios', COUNT(*)::int FROM propietarios
      UNION ALL SELECT 'clientes', COUNT(*)::int FROM clientes
      UNION ALL SELECT 'arrendatarios', COUNT(*)::int FROM arrendatarios
      UNION ALL SELECT 'inmuebles', COUNT(*)::int FROM inmuebles
      UNION ALL SELECT 'imagenes_inmueble', COUNT(*)::int FROM imagenes_inmueble
      UNION ALL SELECT 'visitas', COUNT(*)::int FROM visitas
      UNION ALL SELECT 'contratos', COUNT(*)::int FROM contratos
      UNION ALL SELECT 'pagos', COUNT(*)::int FROM pagos
      UNION ALL SELECT 'garantias', COUNT(*)::int FROM garantias
      UNION ALL SELECT 'movimientos_garantia', COUNT(*)::int FROM movimientos_garantia
      UNION ALL SELECT 'usuarios', COUNT(*)::int FROM usuarios
      ORDER BY tabla
    `);
    this.log.log('Resumen de registros:');
    for (const fila of filas) this.log.log(`  ${fila.tabla.padEnd(22)} ${fila.registros}`);
  }
}
