import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type VisitaDocument = HydratedDocument<Visita>;

@Schema({ timestamps: true })
export class Visita {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  visitorId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  visitedUserId: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date() })
  timestamp: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const VisitaSchema = SchemaFactory.createForClass(Visita);
VisitaSchema.index({ visitedUserId: 1, timestamp: -1 });
