import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/cart.dto';
import { ZodValidationPipe } from 'nestjs-zod';
import { AuthGuard } from '../auth/auth.guard';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @UseGuards(AuthGuard)
  @UsePipes(ZodValidationPipe)
  addToCart(@Request() req, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user.sub, dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  getCart(@Request() req) {
    return this.cartService.getCart(req.user.sub);
  }

  @Delete(':productId')
  @UseGuards(AuthGuard)
  removeFromCart(
    @Param('productId', ParseIntPipe) productId: number,
    @Request() req,
  ) {
    return this.cartService.removeFromCart(req.user.sub, productId);
  }
}
