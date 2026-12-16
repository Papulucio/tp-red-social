/**
 * Archivo: users/users.module.ts
 * Propósito: módulo Nest que agrupa el controller y service de usuarios y registra los modelos User, Post y Visita. (S1)
 * Miembros y comunicación:
 *  - UsersModule
 * Se comunica con: users.controller.ts y users.service.ts, que declara; los schemas user.schema.ts, post.schema.ts y visita.schema.ts, que registra; y exports para que auth.module.ts use UsersService.
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Post, PostSchema } from '../posts/schemas/post.schema.js';
import { Visita, VisitaSchema } from './schemas/visita.schema.js';
import { User, UserSchema } from './schemas/user.schema.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

// Módulo de usuarios; registrado en app.module.ts.
@Module({ // @Module define el módulo Nest
  imports: [ // declara los imports (S1)
    MongooseModule.forFeature([ // registra varios modelos en Mongoose
      { name: User.name, schema: UserSchema }, // modelo User; extra?do de backend/src/users/schemas/user.schema.ts:33, backend/src/users/schemas/user.schema.ts:66
      { name: Post.name, schema: PostSchema }, // modelo Post para traer publicaciones del perfil; extra?do de backend/src/posts/schemas/post.schema.ts:39, backend/src/posts/schemas/post.schema.ts:72
      { name: Visita.name, schema: VisitaSchema }, // modelo Visita; extra?do de backend/src/users/schemas/visita.schema.ts:18, backend/src/users/schemas/visita.schema.ts:33
    ]), // cierra el forFeature
  ], // cierra el array de imports
  controllers: [UsersController], // declara UsersController; extra?do de backend/src/users/users.controller.ts:46 (S1)
  providers: [UsersService], // declara UsersService; extra?do de backend/src/users/users.service.ts:53 (S1)
  exports: [UsersService, MongooseModule], // exporta el service y Mongoose para otros módulos; extra?do de backend/src/users/users.service.ts:53 (S1)
}) // cierra el decorador Module
export class UsersModule {} // exporta la clase UsersModule
