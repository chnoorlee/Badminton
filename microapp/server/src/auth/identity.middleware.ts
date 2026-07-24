import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import type { PortalRequest } from './portal-identity';

const headerValue = (value: string | string[] | undefined) => (
  Array.isArray(value) ? value[0] : value
)?.trim();

@Injectable()
export class IdentityMiddleware implements NestMiddleware {
  use(request: PortalRequest, _response: Response, next: NextFunction) {
    const openId = headerValue(request.headers.openid)
      || headerValue(request.headers['x-tt-openid']);
    const localUserId = process.env.NODE_ENV !== 'production'
      ? headerValue(request.headers['x-portal-user-id']) || 'local-user'
      : undefined;

    request.portalIdentity = {
      userId: openId || localUserId || 'anonymous',
      openId,
      role: 'user',
    };
    next();
  }
}
