import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Student, StudentDocument } from '../schemas/student.schema';
import { CreateStudentDto } from '../dtos/create-student.dto';
import { UpdateStudentDto } from '../dtos/update-student.dto';

@Injectable()
export class StudentRepository {
  constructor(@InjectModel(Student.name) private readonly studentModel: Model<StudentDocument>) {}

  async create(dto: CreateStudentDto, parentId: string): Promise<StudentDocument> {
    const createdStudent = new this.studentModel({
      ...dto,
      parentId: new Types.ObjectId(parentId),
      status: 'created',
    });
    return createdStudent.save();
  }

  async update(id: string, dto: UpdateStudentDto): Promise<StudentDocument | null> {
    return this.studentModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  async findById(id: string): Promise<StudentDocument | null> {
    return this.studentModel.findById(id).exec();
  }

  async findByParentId(parentId: string): Promise<StudentDocument[]> {
    return this.studentModel.find({ parentId: new Types.ObjectId(parentId) }).exec();
  }

  async findAll(): Promise<StudentDocument[]> {
    return this.studentModel.find().exec();
  }

  async updateStatus(id: string, status: string): Promise<StudentDocument | null> {
    return this.studentModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }
}
