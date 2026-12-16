/**
 * Archivo: posts/schemas/post.schema.ts
 * Propósito: define los schemas de publicación y de comentario embebido, con sus índices. (S2)
 * Miembros y comunicación:
 *  - Comentario
 *  - ComentarioSchema
 *  - Post
 *  - PostDocument
 *  - PostSchema
 * Se comunica con: posts.service.ts, users.service.ts, stats.service.ts y seed-admin.ts, que usan Post o Comentario; y con posts.module.ts y stats.module.ts, que registran el schema.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Tipo de documento Mongoose de Post; usado en posts.service.ts:67, users.service.ts:22 y stats.service.ts:28.
export type PostDocument = HydratedDocument<Post>; // alias del documento hidratado de Post

@Schema() // define el schema de comentario embebido
// Clase del comentario embebido; usada en posts.service.ts:47 y :24.
export class Comentario { // clase que representa un comentario
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // referencia al usuario autor ((S2))
  autor: Types.ObjectId; // id del autor (S3)

  @Prop({ required: true, trim: true }) // texto obligatorio y recortado
  texto: string; // texto del comentario (S3)

  @Prop({ default: () => new Date() }) // fecha con valor por defecto ahora
  fecha: Date; // fecha del comentario (S3)

  @Prop({ default: false }) // valor por defecto false
  modificado: boolean; // indica si fue editado (S3)
} // cierra la clase Comentario

// Schema del comentario; usado en la definición de Post en post.schema.ts:61. (S3)
export const ComentarioSchema = SchemaFactory.createForClass(Comentario); // genera el schema de comentario

@Schema({ timestamps: true }) // schema principal con timestamps
// Clase del schema Post; usada en posts.service.ts:47, users.service.ts:22, stats.service.ts:19 y seed-admin.ts.
export class Post { // clase que representa una publicación
  @Prop({ required: true, trim: true }) // título obligatorio y recortado
  titulo: string; // título (S2)

  @Prop({ required: true, trim: true }) // mensaje obligatorio y recortado
  mensaje: string; // mensaje (S2)

  @Prop({ default: '' }) // valor por defecto vacío
  imagenUrl: string; // ruta de la imagen (S2)

  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // referencia al usuario autor
  autor: Types.ObjectId; // id del autor (S2)

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] }) // array de ObjectId que dieron me gusta
  meGusta: Types.ObjectId[]; // usuarios que dieron me gusta (S2)

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] }) // array de ObjectId que guardaron
  guardados: Types.ObjectId[]; // usuarios que guardaron la publicación (S6)

  @Prop({ default: 0 }) // valor por defecto 0
  cantidadCompartidos: number; // contador de compartidos (S6)

  @Prop({ type: [ComentarioSchema], default: [] }) // array de comentarios embebidos
  comentarios: Comentario[]; // lista de comentarios (S3)

  @Prop({ default: true }) // valor por defecto activo
  activo: boolean; // indica si la publicación está visible (S2)

  createdAt?: Date; // fecha automática de creación (S2)
  updatedAt?: Date; // fecha automática de actualización (S2)
} // cierra la clase Post

// Schema generado; registrado en posts.module.ts:21, users.module.ts:21 y stats.module.ts:22.
export const PostSchema = SchemaFactory.createForClass(Post); // genera el schema de Post
PostSchema.index({ activo: 1, createdAt: -1 }); // índice para listar publicaciones activas por fecha
PostSchema.index({ autor: 1, activo: 1, createdAt: -1 }); // índice para publicaciones activas de un autor
PostSchema.index({ guardados: 1, activo: 1 }); // índice para publicaciones guardadas por usuario
