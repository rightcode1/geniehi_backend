import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';
import { OrganizationCoupon } from './entities/organization-coupon.entity';
import { OrganizationCouponUse } from './entities/organization-coupon-use.entity';
import { User } from '../user/entities/user.entity';
import { AdSendHistory } from '../notification-token/entities/ad-send-history.entity';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      OrganizationCoupon,
      OrganizationCouponUse,
      User,
      AdSendHistory,
    ]),
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
