import { Controller, Get, HttpCode, UseGuards } from '@nestjs/common';
import { MerchantGuard } from '../auth/merchant.guard';
import { OperationsService } from './operations.service';

@Controller('api/operations')
@UseGuards(MerchantGuard)
export class OperationsController {
  constructor(private readonly operations: OperationsService) {}

  @Get('status')
  @HttpCode(200)
  status() { return this.operations.status(); }
}
