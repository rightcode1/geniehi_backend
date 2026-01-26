import { Module } from '@nestjs/common';
import { DiscountService } from './discount.service';
import { DiscountController } from './discount.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Discount } from './entities/discount.entity';
import { Company } from '../company/entities/company.entity';
import { DiscountImage } from './entities/discount-image.entity';
import { DiscountStat } from './entities/discount-stat.entity';
import { DiscountBookmark } from './entities/discount-bookmark.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Discount, DiscountImage, Company, DiscountBookmark, DiscountStat])],
  controllers: [DiscountController],
  providers: [DiscountService],
})
export class DiscountModule {}
