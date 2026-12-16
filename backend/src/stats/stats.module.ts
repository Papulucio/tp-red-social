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
      { name: Post.name, schema: PostSchema }, // modelo Post
      { name: User.name, schema: UserSchema }, // modelo User
      { name: Ingreso.name, schema: IngresoSchema }, // modelo Ingreso
      { name: Visita.name, schema: VisitaSchema }, // modelo Visita
      { name: Like.name, schema: LikeSchema }, // modelo Like
    ]), // cierra el forFeature
  ], // cierra el array de imports
  controllers: [StatsController], // declara StatsController (S4)
  providers: [StatsService], // declara StatsService (S4)
}) // cierra el decorador Module
export class StatsModule {} // exporta la clase StatsModule
