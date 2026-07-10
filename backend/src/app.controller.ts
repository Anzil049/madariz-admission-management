import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHeartbeat() {
    return {
      status: 'ok',
      message: 'Madariz School Admission API is running smoothly',
      timestamp: new Date().toISOString(),
    };
  }
}
