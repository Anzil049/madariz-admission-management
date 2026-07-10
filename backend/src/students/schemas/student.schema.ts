import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StudentDocument = Student & Document;

@Schema({ timestamps: true })
export class Student {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  dob: Date;

  @Prop({ required: true, enum: ['male', 'female', 'other'] })
  gender: string;

  @Prop({ required: true })
  previousSchool: string;

  @Prop({ required: true, enum: ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'] })
  applyingGrade: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  parentId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['created', 'fee_paid', 'slot_booked', 'exam_completed', 'admission_completed'],
    default: 'created',
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'ExamSlot', required: false })
  examSlotId?: Types.ObjectId;

  @Prop({ type: Number, required: false, min: 0, max: 100 })
  examScore?: number;

  @Prop({ type: Boolean, required: false, default: false })
  isAbsent?: boolean;

  @Prop({ type: String, required: false })
  assignedCourse?: string;
}

export const StudentSchema = SchemaFactory.createForClass(Student);
