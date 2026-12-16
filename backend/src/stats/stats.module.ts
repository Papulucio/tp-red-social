/**
 * Archivo: stats/stats.module.ts
 * Propósito: módulo Nest que agrupa controller y service de estadísticas y registra los modelos que consulta. (S4)
 * Miembros y comunicación:
 *  - StatsModule
 * Se comunica con: stats.controller.ts y stats.service.ts, que declara; y los schemas Post, User, Ingreso, Visita y Like, que registra.
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Ingreso, IngresoSchema } from '../auth/schemas/ingreso.schema.js';
import { Like, LikeSchema } from '../posts/schemas/like.schema.js';
import { Post, PostSchema } from '../posts/schemas/post.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Visita, VisitaSchema } from '../users/schemas/visita.schema.js';
import { StatsController } from './stats.controller.js';
import { StatsService } from './stats.service.js';

// Módulo de estadísticas; registrado en app.module.ts.
@Module({ // @Module define el módulo Nest
  imports: [ // declara los imports (S4)
    MongooseModule.forFeature([ // registra los modelos usados por las estadísticas
      { name: Post.name, schema: PostSchema }, // modelo Post; extra?do de backend/src/posts/schemas/post.schema.ts:39, backend/src/posts/schemas/post.schema.ts:72
      { name: User.name, schema: UserSchema }, // modelo User; extra?do de backend/src/users/schemas/user.schema.ts:33, backend/src/users/schemas/user.schema.ts:66
      { name: Ingreso.name, schema: IngresoSchema }, // modelo Ingreso; extra?do de backend/src/auth/schemas/ingreso.schema.ts:18, backend/src/auth/schemas/ingreso.schema.ts:27
      { name: Visita.name, schema: VisitaSchema }, // modelo Visita; extra?do de backend/src/users/schemas/visita.schema.ts:18, backend/src/users/schemas/visita.schema.ts:33
      { name: Like.name, schema: LikeSchema }, // modelo Like; extra?do de backend/src/posts/schemas/like.schema.ts:18, backend/src/posts/schemas/like.schema.ts:33
    ]), // cierra el forFeature
  ], // cierra el array de imports
  controllers: [StatsController], // declara StatsController; extra?do de backend/src/stats/stats.controller.ts:25 (S4)
  providers: [StatsService], // declara StatsService; extra?do de backend/src/stats/stats.service.ts:26 (S4)
}) // cierra el decorador Module
export class StatsModule {} // exporta la clase StatsModule
