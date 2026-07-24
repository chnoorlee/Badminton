import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('api')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search')
  @HttpCode(200)
  search(@Query('q') query?: string) {
    return this.searchService.search(query);
  }
}
