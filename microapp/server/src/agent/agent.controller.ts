
import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { AgentService } from './agent.service';
import { DecideRequest, DecideResponse, FeedbackEvent } from './agent.dto';

@Controller('api')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get('feed/content')
  @HttpCode(200)
  content(
    @Req() request: PortalRequest,
    @Query('cursor') cursor?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: string,
    @Query('query') query?: string,
  ) {
    return this.agentService.listContent({ cursor, limit, type, query, userId: requestIdentity(request).userId });
  }

  @Post('feed/content/:contentId/interact')
  @HttpCode(200)
  interact(
    @Req() request: PortalRequest,
    @Param('contentId') contentId: string,
    @Body() body: { userId?: string; action: 'like' | 'favorite' },
  ) {
    return this.agentService.interact(requestIdentity(request).userId, contentId, body.action);
  }

  @Get('feed/content/:contentId/comments')
  @HttpCode(200)
  comments(@Param('contentId') contentId: string) {
    return this.agentService.comments(contentId);
  }

  @Post('feed/content/:contentId/comments')
  @HttpCode(201)
  addComment(
    @Req() request: PortalRequest,
    @Param('contentId') contentId: string,
    @Body() body: { userId?: string; body: string },
  ) {
    return this.agentService.addComment(contentId, requestIdentity(request).userId, body.body);
  }

  /** Feed 决策：用户搜关键词 → 返回推荐卡片 */
  @Post('feed/decide')
  @HttpCode(200)
  async decide(@Body() req: DecideRequest): Promise<DecideResponse> {
    return this.agentService.decide(req);
  }

  /** 卡片消费埋点 */
  @Post('feed/feedback')
  @HttpCode(200)
  async feedback(@Body() event: FeedbackEvent) {
    const result = this.agentService.applyFeedback(event);
    return { ok: true, ...result };
  }

  /** 查看用户画像 */
  @Get('feed/profile/:userId')
  @HttpCode(200)
  async profile(@Param('userId') userId: string) {
    return this.agentService.getProfile(userId);
  }
}
