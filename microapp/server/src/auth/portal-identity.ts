import type { Request } from 'express';

export interface PortalIdentity {
  userId: string;
  openId?: string;
  role: 'user' | 'merchant' | 'admin';
  venueId?: number;
}

export type PortalRequest = Request & { portalIdentity?: PortalIdentity };

export const requestIdentity = (request: PortalRequest): PortalIdentity => (
  request.portalIdentity ?? { userId: 'anonymous', role: 'user' }
);
