import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coupon } from '../coupon/entities/coupon.entity';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionPayment } from './entities/subscription-payment.entity';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { AppleStoreClient } from './store/apple-store.client';
import { GooglePlayClient } from './store/google-play.client';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, SubscriptionPayment, Coupon]),
  ],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, AppleStoreClient, GooglePlayClient],
  // 스토어 클라이언트는 반경 쿠폰 구매 검증(CouponModule)에서도 쓴다.
  exports: [SubscriptionService, AppleStoreClient, GooglePlayClient],
})
export class SubscriptionModule {}
