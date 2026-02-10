import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [PaymentsService, PrismaService],
  controllers: [PaymentsController],
  imports: [AuthModule],
})
export class PaymentsModule {}
