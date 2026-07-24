
import { Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { CoachingService } from './coaching.service';

@Controller('api')
export class CoachingController {
  constructor(private readonly svc: CoachingService) {}
  @Get('coaching/taxonomy') @HttpCode(200) taxonomy() { return this.svc.taxonomy(); }
  @Get('coaching/videos') @HttpCode(200) videos(@Query('category') c?: string, @Query('level') l?: string) { return this.svc.listVideos(c, l); }
  @Get('coaching/videos/:id') @HttpCode(200) video(@Param('id') id: number) { return this.svc.video(id); }
  @Get('coaching/plan') @HttpCode(200) plan(@Req() request: PortalRequest, @Query('level') level?: string) { return this.svc.plan(level, requestIdentity(request).userId); }
  @Post('coaching/plan/:stepKey/toggle') @HttpCode(200) toggle(@Req() request: PortalRequest, @Param('stepKey') stepKey: string) { return this.svc.toggleProgress(stepKey, requestIdentity(request).userId); }
}
