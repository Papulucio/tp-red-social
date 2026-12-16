/**
 * Archivo: auth/auth.module.ts
 * Propósito: módulo Nest que agrupa controller, service, modelo de ingresos y configuración global de JWT. (S1)
 * Miembros y comunicación:
 *  - AuthModule
 * Se comunica con: users.module.ts, que importa; auth.controller.ts y auth.service.ts, que declara; e ingreso.schema.ts y JwtModule, que registra.
 */
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { Ingreso, IngresoSchema } from './schemas/ingreso.schema.js';

// Módulo de autenticación; registrado en app.module.ts.
@Module({ // @Module define el módulo Nest
  imports: [ // declara los imports del módulo (S1)
    UsersModule, // importa UsersModule para reutilizar UsersService; extra?do de backend/src/users/users.module.ts:29
    MongooseModule.forFeature([ // registra el modelo de Ingreso en Mongoose
      { name: Ingreso.name, schema: IngresoSchema }, // asocia Ingreso con su schema; extra?do de backend/src/auth/schemas/ingreso.schema.ts:18, backend/src/auth/schemas/ingreso.schema.ts:27
    ]), // cierra el forFeature
    // Configura JwtModule de forma global y asíncrona.
    JwtModule.registerAsync({ // registra JwtModule de forma asíncrona
      global: true, // lo hace global para todos los módulos
      inject: [ConfigService], // inyecta ConfigService
      useFactory: (config: ConfigService) => ({ // fábrica que construye las opciones de JWT
        secret: config.get<string>('JWT_SECRET') ?? 'red-social-secret', // clave secreta desde configuración con fallback
        signOptions: { // opciones de firma
          expiresIn: '15m', // expiración del token en 15 minutos
        }, // cierra signOptions
      }), // cierra el objeto de opciones
    }), // cierra registerAsync
  ], // cierra el array de imports
  controllers: [AuthController], // declara AuthController; extra?do de backend/src/auth/auth.controller.ts:31 (S1)
  providers: [AuthService], // declara AuthService como provider; extra?do de backend/src/auth/auth.service.ts:35 (S1)
}) // cierra el decorador Module
export class AuthModule {} // exporta la clase AuthModule
