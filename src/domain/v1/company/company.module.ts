import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { User } from '../user/entities/user.entity';
import { CompanyImage } from './entities/company-image.entity';
import { Discount } from '../discount/entities/discount.entity';
import { DiscountStat } from '../discount/entities/discount-stat.entity';
import { MapModule } from '../map/map.module';
import { Coupon } from '../coupon/entities/coupon.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      User,
      CompanyImage,
      Discount,
      DiscountStat,
      Coupon,
    ]),
    MapModule,
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class CompanyModule {}
