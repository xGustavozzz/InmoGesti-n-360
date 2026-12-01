import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { DIRECTORIO_SUBIDAS, RUTA_PUBLICA } from './inmuebles/imagenes.config.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');

  // Las fotografías se sirven fuera del prefijo /api, como recursos estáticos.
  app.useStaticAssets(DIRECTORIO_SUBIDAS, { prefix: RUTA_PUBLICA });

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
    credentials: true,
  });

  // Validación automática de todos los DTO + rechazo de propiedades no declaradas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Respeta @Exclude() de las entidades (p. ej. el hash de contraseña)
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const config = new DocumentBuilder()
    .setTitle('InmoGestión 360 — API')
    .setDescription('API REST de gestión inmobiliaria: inmuebles, contratos, pagos, garantías y visitas.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

  const puerto = Number(process.env.PORT ?? 3000);
  await app.listen(puerto);
  console.log(`API escuchando en http://localhost:${puerto}/api`);
  console.log(`Swagger en       http://localhost:${puerto}/api/docs`);
}
await bootstrap();
