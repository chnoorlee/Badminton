
import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { VenueService } from './venue.service';

@Controller('api')
export class VenueController {
  constructor(private readonly venueService: VenueService) {}

  @Get('venue/meta')
  @HttpCode(200)
  meta() { return this.venueService.meta(); }

  @Get('venue/floor')
  @HttpCode(200)
  floor() { return this.venueService.floor(); }

  @Get('venue/summary')
  @HttpCode(200)
  summary() { return this.venueService.summary(); }

  @Post('venue/floor/:id/status')
  @HttpCode(200)
  setCourtStatus(@Param('id') id: number, @Body() body: { status: string; note: string }) {
    return this.venueService.setCourtStatus(id, body.status, body.note);
  }

  @Get('venue/coaches')
  @HttpCode(200)
  coaches() { return this.venueService.coaches(); }

  @Get('venue/competitions')
  @HttpCode(200)
  competitions() { return this.venueService.competitions(); }

  @Get('venue/matches/completed')
  @HttpCode(200)
  completedMatches(@Query('limit') limit = 30) { return this.venueService.completedMatches(); }

  @Get('venue/floor-by-venue')
  @HttpCode(200)
  floorByVenue() { return this.venueService.floorByVenue(); }

  @Get('venue/courts')
  @HttpCode(200)
  courts() { return this.venueService.listCourts(); }

  @Get('venue/courts/recommend')
  @HttpCode(200)
  recommend() { return this.venueService.listWithScores(); }

  @Get('venue/courts/:id')
  @HttpCode(200)
  court(@Param('id') id: number) { return this.venueService.getCourt(id); }

  @Get('venue/courts/:id/slots')
  @HttpCode(200)
  courtSlots() {
    return [{ time: '18:00-19:00', status: '可订', price: 25 }, { time: '19:00-20:00', status: '可订', price: 25 }, { time: '20:00-21:00', status: '已订', price: 25 }];
  }

  @Get('venue/bookings')
  @HttpCode(200)
  bookings() { return []; }

  @Get('venue/sessions')
  @HttpCode(200)
  sessions() { return []; }

  @Post('venue/sessions/:id/join')
  @HttpCode(200)
  joinSession() { return { ok: true }; }

  @Get('venue/live-courts')
  @HttpCode(200)
  liveCourts(@Query('venue_id') venueId?: number) {
    return this.venueService.liveCourts(Number(venueId) || 1);
  }

  @Get('venue/matchmaking/profile')
  @HttpCode(200)
  matchProfile(@Req() request: PortalRequest) {
    return this.venueService.matchProfile(requestIdentity(request).userId);
  }

  @Post('venue/matchmaking/profile')
  @HttpCode(200)
  updateMatchProfile(
    @Req() request: PortalRequest,
    @Body() body: { nickname?: string; badminton_years?: number; level?: string },
  ) {
    return this.venueService.updateMatchProfile(requestIdentity(request).userId, body);
  }

  @Get('venue/matchmaking/nearby')
  @HttpCode(200)
  nearbyPlayers(@Req() request: PortalRequest) {
    return this.venueService.nearbyPlayers(requestIdentity(request).userId);
  }

  @Get('venue/matchmaking/rooms')
  @HttpCode(200)
  matchRooms(@Query('venue_id') venueId?: number) {
    return this.venueService.matchRooms(venueId ? Number(venueId) : undefined);
  }

  @Post('venue/matchmaking/rooms')
  @HttpCode(201)
  createMatchRoom(
    @Req() request: PortalRequest,
    @Body() body: { venue_id?: number; capacity?: number; level?: string },
  ) {
    return this.venueService.createMatchRoom(requestIdentity(request).userId, body);
  }

  @Post('venue/matchmaking/rooms/:id/join')
  @HttpCode(200)
  joinMatchRoom(@Req() request: PortalRequest, @Param('id') id: number) {
    return this.venueService.joinMatchRoom(Number(id), requestIdentity(request).userId);
  }

  @Post('venue/matchmaking/auto')
  @HttpCode(200)
  autoMatch(
    @Req() request: PortalRequest,
    @Body() body: { venue_id?: number; capacity?: number; level?: string },
  ) {
    return this.venueService.autoMatch(requestIdentity(request).userId, body);
  }

  @Post('venue/matchmaking/invite/:recipientId')
  @HttpCode(201)
  invitePlayer(@Req() request: PortalRequest, @Param('recipientId') recipientId: string) {
    return this.venueService.invitePlayer(requestIdentity(request).userId, recipientId);
  }

  @Get('venue/admin/bookings')
  @HttpCode(200)
  paymentIntent() { return { amount: 25, orderId: 'mock-order' }; }

  @Post('venue/bookings/:id/pay')
  @HttpCode(200)
  pay() { return { ok: true }; }

  @Post('venue/bookings/:id/cancel')
  @HttpCode(200)
  cancel() { return { ok: true }; }
}
