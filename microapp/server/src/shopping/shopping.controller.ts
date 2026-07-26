
import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { ShoppingService } from './shopping.service';

@Controller('api')
export class ShoppingController {
  constructor(private readonly shoppingService: ShoppingService) {}

  @Get('shop/catalog')
  @HttpCode(200)
  catalog() { return this.shoppingService.catalog(); }

  @Get('shop/recommend/rackets')
  @HttpCode(200)
  recommend(@Query('play_style') playStyle?: string, @Query('budget') budget?: number) {
    return this.shoppingService.recommend(playStyle, Number(budget) || undefined);
  }

  @Get('shop/configuration/:level')
  @HttpCode(200)
  configuration(@Param('level') level: string) {
    return this.shoppingService.configuration(level);
  }

  @Get('shop/:category')
  @HttpCode(200)
  list(@Param('category') category: string, @Query('brand') brand?: string) {
    return this.shoppingService.listItems(category, brand);
  }

  @Get('shop/:category/:id')
  @HttpCode(200)
  item(@Param('category') category: string, @Param('id') id: number) {
    return this.shoppingService.getItem(category, id);
  }

  @Get('shop/:category/:id/score-card')
  @HttpCode(200)
  scoreCard(@Param('category') category: string, @Param('id') id: number) {
    return this.shoppingService.scoreCard(category, Number(id));
  }

  @Get('shop/:category/:id/reviews')
  @HttpCode(200)
  reviews(@Param('category') category: string, @Param('id') id: number) {
    return this.shoppingService.reviews(category, Number(id));
  }

  @Post('shop/:category/:id/reviews')
  @HttpCode(201)
  addReview(
    @Req() request: PortalRequest,
    @Param('category') category: string,
    @Param('id') id: number,
    @Body() body: { author_name?: string; score?: number; body?: string },
  ) {
    return this.shoppingService.addReview(category, Number(id), requestIdentity(request).userId, body);
  }
}
