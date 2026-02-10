import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { randomUUID } from 'crypto';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async processPayment(orderId: number, userId: number, fakeCardToken: string) {
    // Find the Order
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId)
      throw new BadRequestException('Not your order');
    if (order.status === 'CANCELLED')
      throw new BadRequestException('Cannot pay for cancelled order');
    if (order.payment) throw new BadRequestException('Order is already paid');

    // Simulate Payment Gateway Logic
    const isSuccess = true;

    if (!isSuccess) {
      throw new BadRequestException('Payment declined by bank');
    }

    // Save the Record
    return this.prisma.payment.create({
      data: {
        orderId: order.id,
        amount: order.totalAmount,
        currency: 'USD',
        status: 'SUCCESS',
        transactionId: `txn_${randomUUID()}`,
      },
    });
  }
}
