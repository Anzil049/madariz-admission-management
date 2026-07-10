import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AdmissionsService } from '../services/admissions.service';
import { UpdateScoreDto } from '../dtos/update-score.dto';
import { AssignCourseDto } from '../dtos/assign-course.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('admissions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admission_team')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Get()
  async getApplications() {
    return this.admissionsService.getApplications();
  }

  @Post(':studentId/score')
  async updateScore(@Param('studentId') studentId: string, @Body() dto: UpdateScoreDto) {
    return this.admissionsService.updateScore(studentId, dto.score, dto.isAbsent);
  }

  @Post(':studentId/course')
  async assignCourse(@Param('studentId') studentId: string, @Body() dto: AssignCourseDto) {
    return this.admissionsService.assignCourse(studentId, dto.course);
  }
}
