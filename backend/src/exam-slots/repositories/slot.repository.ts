import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExamSlot, ExamSlotDocument } from '../schemas/slot.schema';
import { CreateSlotDto } from '../dtos/create-slot.dto';

@Injectable()
export class SlotRepository {
  constructor(@InjectModel(ExamSlot.name) private readonly slotModel: Model<ExamSlotDocument>) {}

  async create(dto: CreateSlotDto): Promise<ExamSlotDocument> {
    const newSlot = new this.slotModel(dto);
    return newSlot.save();
  }

  async findAll(): Promise<ExamSlotDocument[]> {
    return this.slotModel.find().exec();
  }

  async findById(id: string): Promise<ExamSlotDocument | null> {
    return this.slotModel.findById(id).exec();
  }

  async incrementBookedCount(id: string): Promise<ExamSlotDocument | null> {
    // Atomic update to avoid race conditions during slots booking
    return this.slotModel
      .findOneAndUpdate(
        { _id: id, $expr: { $lt: ['$bookedCount', '$capacity'] } },
        { $inc: { bookedCount: 1 } },
        { new: true },
      )
      .exec();
  }
}
