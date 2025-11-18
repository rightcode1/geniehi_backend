import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { InquiryController } from './inquiry.controller';
import { Inquiry } from './entities/inquiry.entity';
import { InquiryService } from './inquiry.service';

@Module({
  imports: [TypeOrmModule.forFeature([Inquiry, User])],
  controllers: [InquiryController],
  providers: [InquiryService],
})
export class InquiryModule {}
