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
      { name: Post.name, schema: PostSchema }, // modelo Post
      { name: Like.name, schema: LikeSchema }, // modelo Like
      { name: Compartido.name, schema: CompartidoSchema }, // modelo Compartido
    ]), // cierra el forFeature
    UsersModule, // importa UsersModule para usar UsersService
  ], // cierra el array de imports
  controllers: [PostsController], // declara PostsController (S2)
  providers: [PostsService], // declara PostsService (S2)
  exports: [PostsService], // exporta PostsService (S2)
}) // cierra el decorador Module
export class PostsModule {} // exporta la clase PostsModule
