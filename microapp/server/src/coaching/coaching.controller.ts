
import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { CoachingService } from './coaching.service';

@Controller('api')
export class CoachingController {
  constructor(private readonly svc: CoachingService) {}
  @Get('coaching/taxonomy') @HttpCode(200) taxonomy() { return this.svc.taxonomy(); }
  @Get('coaching/videos') @HttpCode(200) videos(@Query('category') c?: string, @Query('level') l?: string) { return this.svc.listVideos(c, l); }
}
