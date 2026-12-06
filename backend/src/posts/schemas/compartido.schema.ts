import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CompartidoDocument = HydratedDocument<Compartido>;

@Schema({ timestamps: true })
export class Compartido {
  @Prop({ type: Types.ObjectId, ref: 'Post', required: true })
  publicacion: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  emisor: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  receptor: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CompartidoSchema = SchemaFactory.createForClass(Compartido);
CompartidoSchema.index({ receptor: 1, createdAt: -1 });
CompartidoSchema.index({ publicacion: 1, createdAt: -1 });
CompartidoSchema.index({ emisor: 1, receptor: 1, publicacion: 1 });
