import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { construirOpcionesTypeOrm } from './config/database.config.js';

import { AuthModule } from './auth/auth.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { OficinasModule } from './oficinas/oficinas.module.js';
import { PropietariosModule } from './propietarios/propietarios.module.js';
import { ClientesModule } from './clientes/clientes.module.js';
import { ArrendatariosModule } from './arrendatarios/arrendatarios.module.js';
import { InmueblesModule } from './inmuebles/inmuebles.module.js';
import { VisitasModule } from './visitas/visitas.module.js';
import { ContratosModule } from './contratos/contratos.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { GarantiasModule } from './garantias/garantias.module.js';
import { ConsultasModule } from './consultas/consultas.module.js';
import { PanelModule } from './panel/panel.module.js';
import { ReportesModule } from './reportes/reportes.module.js';
import { SeedModule } from './seed/seed.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => construirOpcionesTypeOrm(config),
    }),
    AuthModule,
    UsuariosModule,
    OficinasModule,
    PropietariosModule,
    ClientesModule,
    ArrendatariosModule,
    InmueblesModule,
    VisitasModule,
    ContratosModule,
    PagosModule,
    GarantiasModule,
    ConsultasModule,
    PanelModule,
    ReportesModule,
    SeedModule,
  ],
})
export class AppModule {}
