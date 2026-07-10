import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { StudentRepository } from '../../students/repositories/student.repository';
import { StudentDocument } from '../../students/schemas/student.schema';

@Injectable()
export class AdmissionsService {
  constructor(private readonly studentRepository: StudentRepository) {}

  async getApplications(): Promise<StudentDocument[]> {
    return this.studentRepository.findAll();
  }

  async updateScore(studentId: string, score?: number, isAbsent?: boolean): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(studentId);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (student.status !== 'slot_booked') {
      throw new BadRequestException('Entrance exam slot must be booked before entering scores');
    }

    if (isAbsent) {
      student.isAbsent = true;
      student.examScore = undefined;
      student.examSlotId = undefined;
      student.status = 'fee_paid';
    } else {
      if (score === undefined) {
        throw new BadRequestException('Exam score is required if student is present');
      }
      student.isAbsent = false;
      student.examScore = score;
      student.status = 'exam_completed';
    }

    await student.save();

    return student;
  }

  async assignCourse(studentId: string, course: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(studentId);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (student.status !== 'exam_completed') {
      throw new BadRequestException('Entrance exam must be completed before assigning a course');
    }

    student.assignedCourse = course;
    student.status = 'admission_completed';
    await student.save();

    return student;
  }
}
