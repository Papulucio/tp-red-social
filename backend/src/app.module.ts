/**
 * Archivo: app.module.ts
 * Propósito: módulo raíz que configura Mongo, archivos estáticos y une los módulos de usuarios, auth, publicaciones y estadísticas. (S1)
 * Miembros y comunicación:
 *  - AppModule
 * Se comunica con: main.ts, que lo arranca; app.controller.ts y app.service.ts; y los módulos UsersModule, AuthModule, PostsModule y StatsModule.
 */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { PostsModule } from './posts/posts.module.js';
import { StatsModule } from './stats/stats.module.js';
import { UsersModule } from './users/users.module.js';

// Módulo raíz; arrancado desde main.ts:14.
@Module({ // @Module define el módulo raíz
  imports: [ // declara los imports (S1)
    ConfigModule.forRoot({ isGlobal: true }), // carga variables de entorno de forma global
    MongooseModule.forRootAsync({ // conecta Mongoose de forma asíncrona
      inject: [ConfigService], // inyecta ConfigService
      useFactory: (config: ConfigService) => ({ // fábrica que construye la conexión
        uri: config.get<string>('MONGO_URI'), // toma la URI desde MONGO_URI
      }), // cierra el objeto de opciones
    }), // cierra forRootAsync
    ServeStaticModule.forRoot({ // sirve archivos estáticos
      rootPath: join(process.cwd(), 'uploads'), // toma la carpeta uploads
      serveRoot: '/uploads', // los expone en /uploads
      serveStaticOptions: { index: false }, // desactiva el index automático
    }), // cierra serveStatic
    UsersModule, // importa UsersModule
    AuthModule, // importa AuthModule
    PostsModule, // importa PostsModule
    StatsModule, // importa StatsModule
  ], // cierra el array de imports
  controllers: [AppController], // declara AppController (S1)
  providers: [AppService], // declara AppService (S1)
}) // cierra el decorador Module
export class AppModule {} // exporta la clase AppModule
