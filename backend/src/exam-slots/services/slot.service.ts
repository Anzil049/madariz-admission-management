import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { SlotRepository } from '../repositories/slot.repository';
import { StudentRepository } from '../../students/repositories/student.repository';
import { CreateSlotDto } from '../dtos/create-slot.dto';
import { BookSlotDto } from '../dtos/book-slot.dto';
import { ExamSlotDocument } from '../schemas/slot.schema';
import { StudentDocument } from '../../students/schemas/student.schema';

@Injectable()
export class SlotService {
  constructor(
    private readonly slotRepository: SlotRepository,
    private readonly studentRepository: StudentRepository,
  ) {}

  async create(dto: CreateSlotDto): Promise<ExamSlotDocument> {
    return this.slotRepository.create(dto);
  }

  async findAll(): Promise<ExamSlotDocument[]> {
    return this.slotRepository.findAll();
  }

  async book(dto: BookSlotDto, parentId: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(dto.studentId);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (student.parentId.toString() !== parentId) {
      throw new ForbiddenException('You do not have permission to modify this application');
    }

    if (student.status === 'created') {
      throw new BadRequestException('Please pay the registration fee before booking an entrance exam slot');
    }

    if (student.status !== 'fee_paid') {
      throw new BadRequestException('A slot has already been booked, or the exam is already completed');
    }

    const slot = await this.slotRepository.findById(dto.slotId);
    if (!slot) {
      throw new NotFoundException('Exam slot not found');
    }

    if (slot.bookedCount >= slot.capacity) {
      throw new BadRequestException('This exam slot is fully booked');
    }

    // Atomically increment the booked count
    const updatedSlot = await this.slotRepository.incrementBookedCount(dto.slotId);
    if (!updatedSlot) {
      throw new BadRequestException('Exam slot filled up. Please select a different slot.');
    }

    // Update the student details
    student.examSlotId = slot.id;
    student.isAbsent = false;
    student.status = 'slot_booked';
    await student.save();

    return student;
  }
}
