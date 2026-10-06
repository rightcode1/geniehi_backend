import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { AppleStoreClient } from './store/apple-store.client';
import { GooglePlayClient } from './store/google-play.client';

@Module({
  imports: [TypeOrmModule.forFeature([Subscription])],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, AppleStoreClient, GooglePlayClient],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
