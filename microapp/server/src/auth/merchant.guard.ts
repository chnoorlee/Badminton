import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { PortalRequest } from './portal-identity';
import { requestIdentity } from './portal-identity';
import { AuthService } from './auth.service';

@Injectable()
export class MerchantGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<PortalRequest>();
    const merchant = this.auth.resolveMerchant(
      requestIdentity(request),
      request.headers as Record<string, unknown>,
    );
    if (!merchant) throw new ForbiddenException('当前账号未完成场馆认证');
    request.portalIdentity = {
      ...requestIdentity(request),
      role: merchant.role,
      venueId: merchant.venue_id,
    };
    return true;
  }
}
