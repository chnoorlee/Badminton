
import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { TournamentService } from './tournament.service';

@Controller('api')
export class TournamentController {
  constructor(private readonly svc: TournamentService) {}
  @Get('tournament/series') @HttpCode(200) series() { return this.svc.listSeries(); }
  @Get('tournament/events') @HttpCode(200) events(@Query('series_id') sid?: number) { return this.svc.listEvents(sid); }
  @Get('tournament/event/:tid') @HttpCode(200) event(@Param('tid') tid: number) { return this.svc.eventDetail(tid); }
  @Get('tournament/counts') @HttpCode(200) counts() { return this.svc.counts(); }
  @Get('tournament/matches') @HttpCode(200) matches(@Query('tid') tid: number, @Query('date') date?: string) { return this.svc.listMatches(tid, date); }
  @Get('tournament/entries') @HttpCode(200) entries(@Query('tid') tid: number, @Query('type') type?: number) { return this.svc.listEntries(tid, type); }
  @Get('tournament/reminders') @HttpCode(200) reminders(@Req() request: PortalRequest) { return this.svc.reminders(requestIdentity(request).userId); }
  @Post('tournament/event/:tid/reminder') @HttpCode(200) reminder(@Req() request: PortalRequest, @Param('tid') tid: number) { return this.svc.setReminder(tid, requestIdentity(request).userId); }
  @Get('tournament/players') @HttpCode(200) players(@Query('query') query?: string) { return this.svc.listPlayers(query); }
  @Get('tournament/player/:name') @HttpCode(200) player(@Param('name') name: string) { return this.svc.playerDetail(name); }
}
