/**
 * Archivo: auth/schemas/ingreso.schema.ts
 * Propósito: define la colección de ingresos, es decir, cada login exitoso, para estadísticas.
 * Miembros y comunicación:
 *  - Ingreso
 *  - IngresoDocument
 *  - IngresoSchema
 * Se comunica con: auth.service.ts:40 y :79, que crea ingresos al loguear; y stats.service.ts, que los lee para métricas.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

// Tipo de documento Mongoose de Ingreso; usado en auth.service.ts:40 y stats.service.ts:31.
export type IngresoDocument = HydratedDocument<Ingreso>; // alias del documento hidratado de Ingreso

@Schema({ timestamps: true }) // define el schema con timestamps automáticos
// Clase del schema; usada en auth.service.ts:39 y stats.service.ts:17.
export class Ingreso { // clase que representa un ingreso
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // campo ObjectId que referencia al usuario ((S5))
  usuario: Types.ObjectId; // id del usuario que ingresó (S5)

  createdAt?: Date; // fecha de creación automática (S5)
  updatedAt?: Date; // fecha de actualización automática (S5)
} // cierra la clase

// Schema generado; registrado en auth.module.ts:22 y usado en stats.service.ts:19.
export const IngresoSchema = SchemaFactory.createForClass(Ingreso); // genera el schema a partir de la clase
IngresoSchema.index({ usuario: 1, createdAt: -1 }); // crea índice para consultar ingresos por usuario y fecha
