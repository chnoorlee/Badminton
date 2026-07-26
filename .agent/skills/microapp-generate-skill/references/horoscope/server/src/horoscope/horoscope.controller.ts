import {
  All,
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Post,
  Query,
} from '@nestjs/common';
import { getUserConstellation as getUserConstellationFromOpenAPI } from '@open-dy/ai_coding_sdk/openapi';
import { HoroscopeService } from './horoscope.service';

/**
 * 抖音卡片数据响应体。
 * data 必须是 JSON 字符串，符合抖音 Feed 卡 DataSchema 要求。
 */
interface DyCardDataResponse {
  success: boolean;
  data: string;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '获取数据失败';
}

/**
 * 星座运势业务 Controller。
 * 正式业务接口放在独立模块中，并在 @Controller() 显式声明 api 前缀。
 */
@Controller('api')
export class HoroscopeController {
  constructor(private readonly horoscopeService: HoroscopeService) {}

  /**
   * 抖音卡片数据接口，返回用户今日运势数据。
   */
  @All('dy_card/data')
  @HttpCode(200)
  async getDyCardData(
    @Headers('x-tt-openid') openId?: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
  ): Promise<DyCardDataResponse> {
    if (!openId) {
      return {
        success: false,
        data: JSON.stringify({ error: '用户未登录' }),
      };
    }

    try {
      let constellation: string | undefined;
      try {
        const openApiConstellation = await getUserConstellationFromOpenAPI(openId, { delegateToken });
        if (openApiConstellation) {
          constellation = openApiConstellation;
        }
      } catch (error: unknown) {
        console.error('[ERROR] 从 OpenAPI 获取星座失败:', error);
      }

      const cardData = await this.horoscopeService.getFeedCardData(
        openId,
        constellation,
        delegateToken,
      );
      return {
        success: true,
        data: JSON.stringify(cardData),
      };
    } catch (error: unknown) {
      console.error('[ERROR] 获取Feed卡数据失败:', error);
      return {
        success: false,
        data: JSON.stringify({ error: getErrorMessage(error) }),
      };
    }
  }

  /**
   * 获取用户星座信息。
   */
  @Get('horoscope/user-constellation')
  async getUserConstellation(
    @Headers('x-tt-openid') openid?: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
  ): Promise<{ constellation: string | null; hasConstellation: boolean }> {
    if (!openid) {
      throw new BadRequestException('用户未登录');
    }

    try {
      const openApiConstellation = await getUserConstellationFromOpenAPI(openid, { delegateToken });
      if (openApiConstellation) {
        return { constellation: openApiConstellation, hasConstellation: true };
      }
    } catch (error: unknown) {
      console.error('[ERROR] 从 OpenAPI 获取星座失败:', error);
    }

    return this.horoscopeService.getUserConstellation(openid);
  }

  /**
   * 设置用户星座。
   */
  @Post('horoscope/user-constellation')
  @HttpCode(200)
  async saveUserConstellation(
    @Headers('x-tt-openid') openid?: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
    @Body('constellation') constellation?: string,
  ): Promise<{ success: boolean; message?: string; hasConstellation?: boolean }> {
    if (!openid) {
      throw new BadRequestException('用户未登录');
    }
    if (!constellation) {
      throw new BadRequestException('星座不能为空');
    }

    try {
      const openApiConstellation = await getUserConstellationFromOpenAPI(openid, { delegateToken });
      if (openApiConstellation) {
        return {
          success: false,
          message: '您已经设置了星座，无法修改',
          hasConstellation: true,
        };
      }
    } catch (error: unknown) {
      console.error('[ERROR] 从 OpenAPI 获取星座失败:', error);
    }

    const result = await this.horoscopeService.saveUserConstellation(openid, constellation);
    if (!result.success && result.hasConstellation) {
      throw new BadRequestException('您已经设置了星座，无法修改');
    }
    return result;
  }

  /**
   * 获取某天运势，默认强制使用 LLM 生成缺失数据。
   */
  @Get('horoscope/daily')
  async getDailyHoroscope(
    @Headers('x-tt-openid') openid?: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
    @Query('date') date?: string,
  ): Promise<unknown> {
    if (!openid) {
      throw new BadRequestException('用户未登录');
    }

    let constellation: string | undefined;
    try {
      const openApiConstellation = await getUserConstellationFromOpenAPI(openid, { delegateToken });
      if (openApiConstellation) {
        constellation = openApiConstellation;
      }
    } catch (error: unknown) {
      console.error('[ERROR] 从 OpenAPI 获取星座失败:', error);
    }

    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.horoscopeService.getDailyHoroscope(
      openid,
      targetDate,
      true,
      constellation,
      delegateToken,
    );
  }

  /**
   * 获取运势历史。
   */
  @Get('horoscope/history')
  async getHoroscopeHistory(
    @Headers('x-tt-openid') openid?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<{ history: unknown[]; dates: string[] }> {
    if (!openid) {
      throw new BadRequestException('用户未登录');
    }
    const pageNumber = parseInt(page || '1', 10);
    const size = parseInt(pageSize || '30', 10);
    return this.horoscopeService.getHoroscopeHistory(openid, pageNumber, size);
  }

  /**
   * 获取公开运势，供 Feed 卡跳转落地页和分享页使用（可不传 openid）。
   * 非云环境下调抖音 OpenAPI（含视频搜索）时，请求头需带 `x-dy-delegatetoken`，否则会漏传 access-token。
   */
  @Get('horoscope/public')
  async getPublicHoroscope(
    @Query('constellation') constellation: string,
    @Query('date') date: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
  ): Promise<{ data: unknown }> {
    console.log('[DEBUG] 获取公开运势:', constellation, date);
    const data = await this.horoscopeService.getPublicHoroscope(
      constellation,
      date,
      delegateToken,
    );
    return { data };
  }
}
