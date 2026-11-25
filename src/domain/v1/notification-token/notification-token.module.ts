import { Module } from '@nestjs/common';
import { NotificationTokenService } from './notification-token.service';
import { NotificationTokenController } from './notification-token.controller';
import { TYPEORM_MODULE_OPTIONS } from '@nestjs/typeorm/dist/typeorm.constants';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationToken } from './entities/notification-token.entity';
import { NotificationTokenRegionSetting } from './entities/notification-token-region-setting.entity';
import { Interest } from '../interest/entities/interest.entity';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { NotificationLog } from '../notification-log/entities/notification-log.entity';
import { Discount } from '../discount/entities/discount.entity';
import { Area } from '../area/entities/area.entity';
import { Point } from '../point/entities/point.entity';
import { Coupon } from '../coupon/entities/coupon.entity';
import { User } from '../user/entities/user.entity';
import { AdSendHistory } from './entities/ad-send-history.entity';
import { SubscriptionModule } from '../subscription/subscription.module';
import { OrganizationModule } from '../organization/organization.module';
import { NotificationInboxModule } from '../notification-inbox/notification-inbox.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      NotificationToken,
      NotificationTokenRegionSetting,
      Interest,
      NotificationLog,
      Discount,
      Area,
      Point,
      Coupon,
      User,
      AdSendHistory,
    ]),
    SubscriptionModule,
    OrganizationModule,
    NotificationInboxModule,
  ],
  controllers: [NotificationTokenController],
  providers: [NotificationTokenService, FirebaseAdminService],
  exports: [NotificationTokenService],
})
export class NotificationTokenModule {}
