import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExamSlotDocument = ExamSlot & Document;

@Schema({ timestamps: true })
export class ExamSlot {
  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  time: string; // e.g., "10:00 AM", "2:00 PM"

  @Prop({ required: true, default: 20 })
  capacity: number;

  @Prop({ required: true, default: 0 })
  bookedCount: number;
}

export const ExamSlotSchema = SchemaFactory.createForClass(ExamSlot);
