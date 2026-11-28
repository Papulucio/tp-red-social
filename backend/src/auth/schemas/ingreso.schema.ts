import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type IngresoDocument = HydratedDocument<Ingreso>;

@Schema({ timestamps: true })
export class Ingreso {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  usuario: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const IngresoSchema = SchemaFactory.createForClass(Ingreso);
IngresoSchema.index({ usuario: 1, createdAt: -1 });
