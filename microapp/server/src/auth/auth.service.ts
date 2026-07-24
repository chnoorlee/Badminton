import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { PortalIdentity } from './portal-identity';

interface MerchantAccount {
  open_id: string;
  venue_id: number;
  role: 'merchant' | 'admin';
  status: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  resolveMerchant(identity: PortalIdentity, headers?: Record<string, unknown>): MerchantAccount | null {
    const account = this.db.get<MerchantAccount>(
      'badminton',
      "SELECT * FROM merchant_account WHERE open_id = ? AND status = 'active'",
      [identity.openId || identity.userId],
    );
    if (account) return account;

    if (process.env.NODE_ENV !== 'production' && headers?.['x-portal-role'] === 'merchant') {
      const venueId = Number(headers['x-portal-venue-id']) || 1;
      return { open_id: identity.userId, venue_id: venueId, role: 'merchant', status: 'active' };
    }
    return null;
  }
}
