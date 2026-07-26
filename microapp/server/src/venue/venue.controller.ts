
import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { VenueService } from './venue.service';
import { MerchantGuard } from '../auth/merchant.guard';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';

@Controller('api')
export class VenueController {
  constructor(private readonly venueService: VenueService) {}

  @Get('venue/meta')
  @HttpCode(200)
  meta() { return this.venueService.meta(); }

  @Get('venue/floor')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  floor(@Req() request: PortalRequest) { return this.venueService.floor(requestIdentity(request).venueId); }

  @Get('venue/summary')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  summary(@Req() request: PortalRequest) { return this.venueService.summary(requestIdentity(request).venueId); }

  @Post('venue/floor/:id/status')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  setCourtStatus(@Req() request: PortalRequest, @Param('id') id: number, @Body() body: { status: string; note: string }) {
    return this.venueService.setCourtStatus(id, body.status, body.note, requestIdentity(request).venueId);
  }

  @Get('venue/coaches')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  coaches(@Req() request: PortalRequest) { return this.venueService.coaches(requestIdentity(request).venueId); }

  @Get('venue/competitions')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  competitions(@Req() request: PortalRequest) { return this.venueService.competitions(requestIdentity(request).venueId); }

  @Get('venue/matches/completed')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  completedMatches(@Req() request: PortalRequest, @Query('limit') limit = 30) {
    return this.venueService.completedMatches(Number(limit) || 30, requestIdentity(request).venueId);
  }

  @Get('venue/courts')
  @HttpCode(200)
  courts() { return this.venueService.listCourts(); }

  @Get('venue/courts/recommend')
  @HttpCode(200)
  recommend() { return this.venueService.listWithScores(); }

  @Get('venue/courts/:id/slots')
  @HttpCode(200)
  slots(@Param('id') id: number, @Query('date') date: string) {
    return this.venueService.slots(id, date);
  }

  @Post('venue/bookings')
  @HttpCode(201)
  createBooking(@Body() body: {
    venue_id: number; court_no: number; book_date: string; slot: string;
    booker: string; phone?: string; user_id?: string;
  }, @Req() request: PortalRequest) {
    return this.venueService.createBooking({ ...body, user_id: requestIdentity(request).userId });
  }

  @Get('venue/bookings')
  @HttpCode(200)
  bookings(@Req() request: PortalRequest) {
    return this.venueService.bookings(requestIdentity(request).userId);
  }

  @Post('venue/bookings/:id/payment-intent')
  @HttpCode(200)
  paymentIntent(@Req() request: PortalRequest, @Param('id') id: number) {
    return this.venueService.paymentIntent(Number(id), requestIdentity(request).userId);
  }

  @Post('venue/bookings/:id/pay')
  @HttpCode(200)
  payBooking(@Req() request: PortalRequest, @Param('id') id: number, @Body() body: { paymentRef?: string; orderId?: string }) {
    return this.venueService.confirmPayment(Number(id), requestIdentity(request).userId, body || {});
  }

  @Post('venue/bookings/:id/cancel')
  @HttpCode(200)
  cancelBooking(@Req() request: PortalRequest, @Param('id') id: number) {
    return this.venueService.cancelBooking(Number(id), requestIdentity(request).userId);
  }

  @Get('venue/sessions')
  @HttpCode(200)
  sessions() { return this.venueService.sessions(); }

  @Post('venue/sessions')
  @HttpCode(201)
  createSession(@Req() request: PortalRequest, @Body() body: {
    venue_id: number; title: string; play_date: string; slot: string;
    level?: string; capacity?: number; owner_id?: string;
  }) {
    return this.venueService.createSession({ ...body, owner_id: requestIdentity(request).userId });
  }

  @Post('venue/sessions/:id/join')
  @HttpCode(200)
  joinSession(@Param('id') id: number) { return this.venueService.joinSession(id); }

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
  @UseGuards(MerchantGuard)
  adminBookings(@Req() request: PortalRequest) { return this.venueService.adminBookings(requestIdentity(request).venueId); }

  @Post('venue/admin/bookings/:id/status')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  updateAdminBooking(@Req() request: PortalRequest, @Param('id') id: number, @Body() body: { status: '已确认' | '已退款' }) {
    if (!['已确认', '已退款'].includes(body.status)) throw new BadRequestException('订单状态无效');
    return this.venueService.updateAdminBookingStatus(Number(id), requestIdentity(request).venueId || 0, body.status);
  }

  @Post('venue/admin/:venueId/price')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  setVenuePrice(@Req() request: PortalRequest, @Body() body: { price: number }) {
    return this.venueService.setVenuePrice(requestIdentity(request).venueId || 0, Number(body.price));
  }

  @Get('venue/admin/schedules')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  schedules(@Req() request: PortalRequest) { return this.venueService.schedules(requestIdentity(request).venueId); }

  @Post('venue/admin/schedules')
  @HttpCode(201)
  @UseGuards(MerchantGuard)
  createSchedule(@Req() request: PortalRequest, @Body() body: { coach_id: number; venue_id: number; class_date: string; slot: string; course_name: string; capacity?: number }) {
    return this.venueService.createSchedule({ ...body, venue_id: requestIdentity(request).venueId || 0 });
  }

  @Post('venue/admin/competitions')
  @HttpCode(201)
  @UseGuards(MerchantGuard)
  createCompetition(@Req() request: PortalRequest, @Body() body: { name: string; category?: string; start_time?: string }) {
    return this.venueService.createCompetition({ ...body, venue_id: requestIdentity(request).venueId });
  }

  @Get('venue/matches/active')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  activeMatches(@Req() request: PortalRequest) { return this.venueService.activeMatches(requestIdentity(request).venueId); }

  @Post('venue/matches')
  @HttpCode(201)
  @UseGuards(MerchantGuard)
  createMatch(@Req() request: PortalRequest, @Body() body: {
    side_a: string; side_b: string; target_points?: number; win_by?: number;
    cap_points?: number; best_of?: number; competition_id?: number; court_id?: number;
    referee?: string; player_a_id?: number; player_b_id?: number;
  }) { return this.venueService.createMatch({ ...body, venue_id: requestIdentity(request).venueId }); }

  @Get('venue/matches/:id')
  @HttpCode(200)
  match(@Param('id') id: number) { return this.venueService.match(Number(id)); }

  @Post('venue/matches/:id/score')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  scoreMatch(@Req() request: PortalRequest, @Param('id') id: number, @Body() body: { side: 'a' | 'b'; reason?: string }) {
    this.venueService.assertMatchVenue(Number(id), requestIdentity(request).venueId || 0);
    return this.venueService.scoreMatch(Number(id), body.side, body.reason);
  }

  @Post('venue/matches/:id/undo')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  undoScore(@Req() request: PortalRequest, @Param('id') id: number) {
    this.venueService.assertMatchVenue(Number(id), requestIdentity(request).venueId || 0);
    return this.venueService.undoScore(Number(id));
  }

  @Post('venue/matches/:id/finish')
  @HttpCode(200)
  @UseGuards(MerchantGuard)
  finishMatch(@Req() request: PortalRequest, @Param('id') id: number) {
    this.venueService.assertMatchVenue(Number(id), requestIdentity(request).venueId || 0);
    return this.venueService.finishMatch(Number(id));
  }

  @Get('venue/courts/:id')
  @HttpCode(200)
  court(@Param('id') id: number) { return this.venueService.getCourt(id); }
}
