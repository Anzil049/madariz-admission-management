import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { SlotService } from '../services/slot.service';
import { CreateSlotDto } from '../dtos/create-slot.dto';
import { BookSlotDto } from '../dtos/book-slot.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('exam-slots')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SlotsController {
  constructor(private readonly slotService: SlotService) {}

  @Post()
  @Roles('admission_team')
  async create(@Body() createDto: CreateSlotDto) {
    return this.slotService.create(createDto);
  }

  @Get()
  async findAll() {
    return this.slotService.findAll();
  }

  @Post('book')
  @Roles('parent')
  async book(@Body() bookDto: BookSlotDto, @CurrentUser() user: any) {
    return this.slotService.book(bookDto, user.id);
  }
}
