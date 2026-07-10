import * as dotenv from 'dotenv';
dotenv.config();

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { StudentsModule } from './students/students.module';
import { ExamSlotsModule } from './exam-slots/slots.module';
import { AdmissionsModule } from './admissions/admissions.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school-admission'),
    AuthModule,
    StudentsModule,
    ExamSlotsModule,
    AdmissionsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
