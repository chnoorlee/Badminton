import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MerchantGuard } from './merchant.guard';

@Module({
  controllers: [AuthController],
  providers: [AuthService, MerchantGuard],
  exports: [AuthService, MerchantGuard],
})
export class AuthModule {}
