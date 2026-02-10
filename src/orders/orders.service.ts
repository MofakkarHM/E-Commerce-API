import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(userId: number) {
    // Check for Fraud
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user!.isFlagged) {
      throw new BadRequestException(
        'Account suspended due to excessive cancellations.',
      );
    }

    // Get the User's Cart with all items
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Calculate Total Price & Check Stock
    let totalAmount = 0;

    for (const item of cart.items) {
      // Check if enough stock exists
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Not enough stock for ${item.product.name}`,
        );
      }
      // Calculate price
      totalAmount += Number(item.product.price) * item.quantity;
    }

    return this.prisma.$transaction(async (tx) => {
      // Create the Order
      const order = await tx.order.create({
        data: {
          userId,
          totalAmount,
          status: 'PENDING',
        },
      });

      // Create Order Items
      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            priceAtPurchase: item.product.price,
          },
        });

        // Deduct Stock from Product
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Clear the Cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return order;
    });
  }

  // Get User's Past Orders
  async getUserOrders(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
    });
  }

  async cancelOrder(orderId: number, userId: number) {
    // Find the order
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId)
      throw new BadRequestException('Not your order');
    if (order.status !== 'PENDING')
      throw new BadRequestException('Cannot cancel shipped order');

    // START TRANSACTION
    return this.prisma.$transaction(async (tx) => {
      // Restock products
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      // Update Order Status
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' },
      });

      // Update User Fraud Stats
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          cancellationCount: { increment: 1 },
        },
      });

      // Check for Fraud (Threshold: 3 cancellations)
      if (user.cancellationCount > 3) {
        await tx.user.update({
          where: { id: userId },
          data: { isFlagged: true },
        });
        return {
          message:
            'Order cancelled. WARNING: Account flagged for suspicious activity.',
        };
      }

      return { message: 'Order cancelled successfully' };
    });
  }

  // Update Status (Admin Only)
  async updateStatus(orderId: number, status: 'SHIPPED' | 'DELIVERED') {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) throw new NotFoundException('Order not found');

    if (order.status === 'CANCELLED') {
      throw new BadRequestException(
        'Cannot update status of a cancelled order',
      );
    }
    if (order.status === 'DELIVERED') {
      throw new BadRequestException('Order is already delivered');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
  }
}
