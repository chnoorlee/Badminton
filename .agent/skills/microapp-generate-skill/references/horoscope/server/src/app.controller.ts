import { Controller, Get, Headers, Query } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * 模板参考 Controller。
 * 正式业务接口不要继续堆叠在这里，应放入独立业务模块。
 */
@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * 示例接口
   * @param llm 是否使用LLM（1表示使用，其他表示不使用）
   * @returns 包含问候消息的对象
   */
  @Get('hello')
  async getHello(@Query('llm') llm?: string, @Headers('x-dy-delegatetoken') delegateToken?: string): Promise<{ message: string }> {
    return this.appService.getHello(llm === '1', delegateToken);
  }
}

/**
 * 健康检查控制器
 * 用于服务验活，不使用全局前缀
 */
@Controller('v1')
export class HealthController {
  /**
   * 服务验活接口
   * 平台通过该接口状态（是否返回 Status Code 200）判断服务存活性
   */
  @Get('ping')
  ping(): string {
    return 'pong';
  }
}

