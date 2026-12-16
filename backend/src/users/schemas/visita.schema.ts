/**
 * Archivo: users/schemas/visita.schema.ts
 * Propósito: define la colección de visitas a perfiles para las estadísticas.
 * Miembros y comunicación:
 *  - Visita
 *  - VisitaDocument
 *  - VisitaSchema
 * Se comunica con: users.service.ts:57 y :78, que registra visitas; y stats.service.ts:33, que las consulta.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Tipo de documento Mongoose de Visita; usado en users.service.ts:57 y stats.service.ts:33.
export type VisitaDocument = HydratedDocument<Visita>; // alias del documento hidratado de Visita

@Schema({ timestamps: true }) // schema con timestamps automáticos
// Clase del schema Visita; usada en users.service.ts:23 y stats.service.ts:21.
export class Visita { // clase que representa una visita a un perfil
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // campo ObjectId que referencia al visitante ((S5))
  visitorId: Types.ObjectId; // id del usuario que visita (S5)

  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // campo ObjectId que referencia al visitado
  visitedUserId: Types.ObjectId; // id del usuario visitado (S5)

  @Prop({ type: Date, default: () => new Date() }) // fecha por defecto ahora
  timestamp: Date; // momento de la visita (S5)

  createdAt?: Date; // fecha automática de creación (S5)
  updatedAt?: Date; // fecha automática de actualización (S5)
} // cierra la clase

// Schema generado; registrado en users.module.ts:22 y usado en stats.service.ts:20.
export const VisitaSchema = SchemaFactory.createForClass(Visita); // genera el schema
VisitaSchema.index({ visitedUserId: 1, timestamp: -1 }); // índice para consultar visitas por usuario y fecha
