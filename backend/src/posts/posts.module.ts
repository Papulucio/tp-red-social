/**
 * Archivo: posts/posts.module.ts
 * Propósito: módulo Nest que agrupa controller y service de publicaciones y registra los modelos Post, Like y Compartido. (S2)
 * Miembros y comunicación:
 *  - PostsModule
 * Se comunica con: posts.controller.ts y posts.service.ts, que declara; los schemas post, like y compartido, que registra; y users.module.ts, que importa.
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module.js';
import { Compartido, CompartidoSchema } from './schemas/compartido.schema.js';
import { Like, LikeSchema } from './schemas/like.schema.js';
import { Post, PostSchema } from './schemas/post.schema.js';
import { PostsController } from './posts.controller.js';
import { PostsService } from './posts.service.js';

// Módulo de publicaciones; registrado en app.module.ts.
@Module({ // @Module define el módulo Nest
  imports: [ // declara los imports (S2)
    MongooseModule.forFeature([ // registra los modelos de publicaciones en Mongoose
      { name: Post.name, schema: PostSchema }, // modelo Post; extra?do de backend/src/posts/schemas/post.schema.ts:39, backend/src/posts/schemas/post.schema.ts:72
      { name: Like.name, schema: LikeSchema }, // modelo Like; extra?do de backend/src/posts/schemas/like.schema.ts:18, backend/src/posts/schemas/like.schema.ts:33
      { name: Compartido.name, schema: CompartidoSchema }, // modelo Compartido; extra?do de backend/src/posts/schemas/compartido.schema.ts:18, backend/src/posts/schemas/compartido.schema.ts:33
    ]), // cierra el forFeature
    UsersModule, // importa UsersModule para usar UsersService; extra?do de backend/src/users/users.module.ts:29
  ], // cierra el array de imports
  controllers: [PostsController], // declara PostsController; extra?do de backend/src/posts/posts.controller.ts:54 (S2)
  providers: [PostsService], // declara PostsService; extra?do de backend/src/posts/posts.service.ts:65 (S2)
  exports: [PostsService], // exporta PostsService; extra?do de backend/src/posts/posts.service.ts:65 (S2)
}) // cierra el decorador Module
export class PostsModule {} // exporta la clase PostsModule
