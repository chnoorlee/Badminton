
import { Controller, Get, HttpCode, Param, Query } from '@nestjs/common';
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
}
