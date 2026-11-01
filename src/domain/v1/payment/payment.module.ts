import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Coupon } from '../coupon/entities/coupon.entity';
import { SubscriptionPayment } from '../subscription/entities/subscription-payment.entity';
import { Subscription } from '../subscription/entities/subscription.entity';
import { SubscriptionModule } from '../subscription/subscription.module';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Coupon, SubscriptionPayment, Subscription]),
    SubscriptionModule,
  ],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
