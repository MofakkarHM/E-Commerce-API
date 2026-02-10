import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [ProductsService, PrismaService],
  controllers: [ProductsController],
  imports: [AuthModule],
})
export class ProductsModule {}
