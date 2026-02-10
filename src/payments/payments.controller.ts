import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { AuthGuard } from '../auth/auth.guard';
import { z } from 'zod';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @UseGuards(AuthGuard)
  async makePayment(
    @Request() req,
    @Body() body: { orderId: number; cardToken: string },
  ) {
    if (!body.orderId) throw new Error('Order ID is required');

    return this.paymentsService.processPayment(
      body.orderId,
      req.user.sub,
      body.cardToken,
    );
  }
}
