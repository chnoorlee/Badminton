
import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { AgentService } from './agent.service';
import { DecideRequest, DecideResponse, FeedbackEvent } from './agent.dto';

@Controller('api')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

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
