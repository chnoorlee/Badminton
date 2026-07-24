import { Controller, Get, HttpCode, Req } from '@nestjs/common';
import type { PortalRequest } from './portal-identity';
import { requestIdentity } from './portal-identity';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('me')
  @HttpCode(200)
  me(@Req() request: PortalRequest) {
    const identity = requestIdentity(request);
    const merchant = this.auth.resolveMerchant(identity, request.headers as Record<string, unknown>);
    return {
      userId: identity.userId,
      authenticated: identity.userId !== 'anonymous',
      merchant: merchant ? { venueId: merchant.venue_id, role: merchant.role } : null,
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    };
  }
}
