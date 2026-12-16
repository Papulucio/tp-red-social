/**
 * Archivo: posts/schemas/like.schema.ts
 * Propósito: define la colección de likes para estadísticas y seguimiento histórico.
 * Miembros y comunicación:
 *  - Like
 *  - LikeDocument
 *  - LikeSchema
 * Se comunica con: posts.service.ts:46 y :38, que lo crea y actualiza al dar o quitar like; stats.service.ts:18 y :20, que lo consulta; y posts.module.ts:12 y stats.module.ts:12, que lo registran.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Tipo de documento Mongoose de Like; usado en posts.service.ts:68 y stats.service.ts:34.
export type LikeDocument = HydratedDocument<Like>; // alias del documento hidratado de Like

@Schema({ timestamps: true }) // schema con timestamps automáticos
// Clase del schema Like; usada en posts.service.ts:46 y stats.service.ts:18.
export class Like { // clase que representa un like
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // referencia al usuario que dio like ((S2))
  usuario: Types.ObjectId; // id del usuario (S2)

  @Prop({ type: Types.ObjectId, ref: 'Post', required: true }) // referencia a la publicación
  publicacion: Types.ObjectId; // id de la publicación (S2)

  @Prop({ default: true }) // valor por defecto activo
  activo: boolean; // indica si el like sigue vigente (S2)

  createdAt?: Date; // fecha automática de creación (S2)
  updatedAt?: Date; // fecha automática de actualización (S2)
} // cierra la clase

// Schema generado; registrado en posts.module.ts:22 y stats.module.ts:26.
export const LikeSchema = SchemaFactory.createForClass(Like); // genera el schema
LikeSchema.index({ createdAt: 1 }); // índice por fecha para estadísticas
LikeSchema.index({ usuario: 1, publicacion: 1, activo: 1 }); // índice para buscar likes de un usuario en una publicación
