import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BannerService } from './banner.service';
import { BannerController } from './banner.controller';

import { Banner } from './entities/banner.entity';
import { BannerImage } from './entities/banner-image.entity';
import { Company } from '../company/entities/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Banner, BannerImage, Company])],
  controllers: [BannerController],
  providers: [BannerService],
  // 필요하면 다른 모듈에서 사용하도록 export
  // exports: [BannerService],
})
export class BannerModule {}
