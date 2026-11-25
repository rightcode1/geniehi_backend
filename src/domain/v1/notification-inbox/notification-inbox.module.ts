import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationInbox } from './entities/notification-inbox.entity';
import { NotificationToken } from '../notification-token/entities/notification-token.entity';
import { NotificationInboxService } from './notification-inbox.service';
import { NotificationInboxController } from './notification-inbox.controller';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationInbox, NotificationToken])],
  providers: [NotificationInboxService],
  controllers: [NotificationInboxController],
  exports: [NotificationInboxService],
})
export class NotificationInboxModule {}
