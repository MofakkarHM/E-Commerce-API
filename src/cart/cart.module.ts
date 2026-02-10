import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [CartService, PrismaService],
  controllers: [CartController],
  imports: [AuthModule],
})
export class CartModule {}
