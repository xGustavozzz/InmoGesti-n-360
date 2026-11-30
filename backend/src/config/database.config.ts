import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { ConfigService } from '@nestjs/config';

import { Oficina } from '../oficinas/entities/oficina.entity.js';
import { Propietario } from '../propietarios/entities/propietario.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Arrendatario } from '../arrendatarios/entities/arrendatario.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Inmueble } from '../inmuebles/entities/inmueble.entity.js';
import { ImagenInmueble } from '../inmuebles/entities/imagen-inmueble.entity.js';
import { Visita } from '../visitas/entities/visita.entity.js';
import { Contrato } from '../contratos/entities/contrato.entity.js';
import { Pago } from '../pagos/entities/pago.entity.js';
import { Garantia } from '../garantias/entities/garantia.entity.js';
import { MovimientoGarantia } from '../garantias/entities/movimiento-garantia.entity.js';

/** Registro explícito de entidades: en ESM es más fiable que los globs de archivos. */
export const ENTIDADES = [
  Oficina, Propietario, Cliente, Arrendatario, Usuario,
  Inmueble, ImagenInmueble, Visita,
  Contrato, Pago, Garantia, MovimientoGarantia,
];

export function construirOpcionesTypeOrm(config: ConfigService): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: config.get<string>('DB_HOST', 'localhost'),
    port: Number(config.get<string>('DB_PORT', '5432')),
    username: config.get<string>('DB_USER', 'postgres'),
    password: config.get<string>('DB_PASSWORD', 'postgres'),
    database: config.get<string>('DB_NAME', 'inmogestion360'),
    entities: ENTIDADES,
    synchronize: config.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
    logging: ['error', 'warn'],
  };
}
