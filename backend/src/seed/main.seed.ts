import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module.js';
import { SeedService } from './seed.service.js';

/**
 * Carga de datos de demostración (RF-11 / sección 14 del caso).
 * Uso: npm run seed
 */
async function ejecutar() {
  const log = new Logger('Seed');
  const contexto = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });

  try {
    await contexto.get(SeedService).ejecutar();
    log.log('Carga de datos completada');
  } catch (error) {
    log.error('La carga de datos falló', error as Error);
    process.exitCode = 1;
  } finally {
    await contexto.close();
  }
}

void ejecutar();
