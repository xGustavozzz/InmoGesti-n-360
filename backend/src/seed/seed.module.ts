import { Module } from '@nestjs/common';
import { SeedService } from './seed.service.js';

/** Módulo auxiliar: se usa solo desde `npm run seed`, no se expone por HTTP. */
@Module({
  providers: [SeedService],
})
export class SeedModule {}
