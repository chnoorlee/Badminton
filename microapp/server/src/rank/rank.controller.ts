
import { Controller, Get, HttpCode, Param, Query } from '@nestjs/common';
import { RankService } from './rank.service';

@Controller('api')
export class RankController {
  constructor(private readonly svc: RankService) {}
  @Get('rank/players') @HttpCode(200) players(
    @Query('kind') kind?: string,
    @Query('scope') scope?: string,
    @Query('category') category?: string,
  ) { return this.svc.listPlayers(kind, scope, category); }
  @Get('rank/player/:pid') @HttpCode(200) player(@Param('pid') pid: number) { return { player: this.svc.getPlayer(pid), eloHistory: this.svc.eloHistory(pid) }; }
  @Get('rank/leaderboard/amateur') @HttpCode(200) lbAmateur() { return this.svc.leaderboardAmateur(); }
  @Get('rank/leaderboard/pro') @HttpCode(200) lbPro(@Query('category') category?: string) { return this.svc.leaderboardPro(category); }
}
