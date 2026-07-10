import { Controller, Post, Put, Get, Body, Param, UseGuards } from '@nestjs/common';
import { StudentService } from '../services/student.service';
import { CreateStudentDto } from '../dtos/create-student.dto';
import { UpdateStudentDto } from '../dtos/update-student.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @Roles('parent')
  async create(@Body() createDto: CreateStudentDto, @CurrentUser() user: any) {
    return this.studentService.create(createDto, user.id);
  }

  @Put(':id')
  @Roles('parent')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateStudentDto,
    @CurrentUser() user: any,
  ) {
    return this.studentService.update(id, updateDto, user.id);
  }

  @Get(':id')
  async findById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.studentService.findById(id, user.id, user.role);
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    return this.studentService.findAll(user.id, user.role);
  }

  @Post(':id/pay')
  @Roles('parent')
  async payRegistrationFee(@Param('id') id: string, @CurrentUser() user: any) {
    return this.studentService.payRegistrationFee(id, user.id);
  }
}
