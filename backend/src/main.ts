/**
 * Archivo: main.ts
 * Propósito: punto de entrada del backend; crea la app Nest, habilita CORS, activa la validación global y escucha en un puerto. (S1)
 * Miembros y comunicación:
 *  - bootstrap
 * Se comunica con: app.module.ts, que arranca toda la aplicación, y usa ValidationPipe de Nest.
 */
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Función de arranque de la aplicación. ((S1))
async function bootstrap() { // define la función principal de arranque
  const app = await NestFactory.create(AppModule); // crea la instancia de Nest con AppModule; extra?do de backend/src/app.module.ts:43

  app.enableCors({ // habilita CORS
    origin: true, // acepta cualquier origen
    credentials: true, // permite credenciales
  }); // cierra la configuración de CORS

  app.useGlobalPipes( // registra pipes globales
    new ValidationPipe({ // activa ValidationPipe
      whitelist: true, // elimina campos no declarados en los DTO
      transform: true, // transforma los tipos de los datos
      forbidNonWhitelisted: false, // no prohíbe campos extra, solo los ignora
    }), // cierra la configuración del pipe
  ); // cierra useGlobalPipes

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0'); // escucha en el puerto de entorno o 3000
} // cierra bootstrap
await bootstrap(); // ejecuta bootstrap al iniciar
