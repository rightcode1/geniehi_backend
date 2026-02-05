import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { InquiryController } from './inquiry.controller';
import { Inquiry } from './entities/inquiry.entity';
import { InquiryService } from './inquiry.service';
import { NotificationTokenModule } from '../notification-token/notification-token.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inquiry, User]),
    NotificationTokenModule,
  ],
  controllers: [InquiryController],
  providers: [InquiryService],
})
export class InquiryModule {}
