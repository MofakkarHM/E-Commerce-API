import {
  Controller,
  Post,
  Get,
  Request,
  UseGuards,
  Patch,
  Param,
  ParseIntPipe,
  Body,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(AuthGuard)
  createOrder(@Request() req) {
    return this.ordersService.createOrder(req.user.sub);
  }

  @Get()
  @UseGuards(AuthGuard)
  getUserOrders(@Request() req) {
    return this.ordersService.getUserOrders(req.user.sub);
  }

  @Patch(':id/cancel')
  @UseGuards(AuthGuard)
  cancelOrder(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.ordersService.cancelOrder(id, req.user.sub);
  }

  @Patch(':id/status')
  @Roles('ADMIN')
  @UseGuards(RolesGuard)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: 'SHIPPED' | 'DELIVERED' },
  ) {
    return this.ordersService.updateStatus(id, body.status);
  }
}
