import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { StudentRepository } from '../repositories/student.repository';
import { CreateStudentDto } from '../dtos/create-student.dto';
import { UpdateStudentDto } from '../dtos/update-student.dto';
import { StudentDocument } from '../schemas/student.schema';

@Injectable()
export class StudentService {
  constructor(private readonly studentRepository: StudentRepository) {}

  private validateAge(dob: string) {
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) {
      throw new BadRequestException('Please enter a valid date of birth');
    }
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 4) {
      throw new BadRequestException('Student must be at least 4 years old');
    }
  }

  async create(dto: CreateStudentDto, parentId: string): Promise<StudentDocument> {
    this.validateAge(dto.dob);
    return this.studentRepository.create(dto, parentId);
  }

  async update(id: string, dto: UpdateStudentDto, parentId: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (student.parentId.toString() !== parentId) {
      throw new ForbiddenException('You do not have access to edit this application');
    }

    if (student.status !== 'created') {
      throw new BadRequestException('Application details cannot be edited after registration fee has been paid');
    }

    if (dto.dob) {
      this.validateAge(dto.dob);
    }

    const updated = await this.studentRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException('Student application not found during update');
    }
    return updated;
  }

  async findById(id: string, userId: string, role: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (role === 'parent' && student.parentId.toString() !== userId) {
      throw new ForbiddenException('You do not have access to view this application');
    }

    return student;
  }

  async findAll(userId: string, role: string): Promise<StudentDocument[]> {
    if (role === 'admission_team') {
      return this.studentRepository.findAll();
    }
    return this.studentRepository.findByParentId(userId);
  }

  async payRegistrationFee(id: string, parentId: string): Promise<StudentDocument> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException('Student application not found');
    }

    if (student.parentId.toString() !== parentId) {
      throw new ForbiddenException('You do not have permission to pay fee for this application');
    }

    if (student.status !== 'created') {
      throw new BadRequestException('Registration fee has already been paid for this application');
    }

    const updated = await this.studentRepository.updateStatus(id, 'fee_paid');
    if (!updated) {
      throw new NotFoundException('Student application not found during payment process');
    }
    return updated;
  }
}
