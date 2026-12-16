/**
 * Archivo: posts/schemas/compartido.schema.ts
 * Propósito: define la colección de compartidos de publicaciones entre usuarios. (S6)
 * Miembros y comunicación:
 *  - Compartido
 *  - CompartidoDocument
 *  - CompartidoSchema
 * Se comunica con: posts.service.ts:45 y :39, que lo usa en compartir y listar compartidos; y posts.module.ts:11 y :15, que lo registra.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Tipo de documento Mongoose de Compartido; usado en posts.service.ts:69.
export type CompartidoDocument = HydratedDocument<Compartido>; // alias del documento hidratado de Compartido

@Schema({ timestamps: true }) // schema con timestamps automáticos
// Clase del schema Compartido; usada en posts.service.ts:45.
export class Compartido { // clase que representa un compartido
  @Prop({ type: Types.ObjectId, ref: 'Post', required: true }) // referencia a la publicación compartida ((S6))
  publicacion: Types.ObjectId; // id de la publicación (S6)

  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // referencia al usuario que comparte
  emisor: Types.ObjectId; // id del emisor (S6)

  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // referencia al usuario que recibe
  receptor: Types.ObjectId; // id del receptor (S6)

  createdAt?: Date; // fecha automática de creación (S6)
  updatedAt?: Date; // fecha automática de actualización (S6)
} // cierra la clase

// Schema generado; registrado en posts.module.ts:23.
export const CompartidoSchema = SchemaFactory.createForClass(Compartido); // genera el schema
CompartidoSchema.index({ receptor: 1, createdAt: -1 }); // índice para consultar compartidos recibidos por fecha
CompartidoSchema.index({ publicacion: 1, createdAt: -1 }); // índice para consultar compartidos de una publicación
CompartidoSchema.index({ emisor: 1, receptor: 1, publicacion: 1 }); // índice para evitar duplicados emisor-receptor-publicación
