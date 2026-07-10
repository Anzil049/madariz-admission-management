import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SlotsController } from './controllers/slots.controller';
import { SlotService } from './services/slot.service';
import { SlotRepository } from './repositories/slot.repository';
import { ExamSlot, ExamSlotSchema } from './schemas/slot.schema';
import { StudentsModule } from '../students/students.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ExamSlot.name, schema: ExamSlotSchema }]),
    StudentsModule,
    AuthModule,
  ],
  controllers: [SlotsController],
  providers: [SlotService, SlotRepository],
  exports: [SlotService, SlotRepository],
})
export class ExamSlotsModule {}
