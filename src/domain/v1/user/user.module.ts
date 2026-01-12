import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { NotificationTokenService } from '../notification-token/notification-token.service';
import { Interest } from '../interest/entities/interest.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Interest])],
  controllers: [UserController],
  providers: [UserService, FirebaseAdminService],
  exports: [UserService],
})
export class UserModule {}
