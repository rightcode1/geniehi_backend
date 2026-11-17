import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SnsVerifyService } from './sns-verify.service';
import { AppleAuthService } from './apple-auth.service';
import { UserModule } from '../user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { AuthCertCode } from './entities/auth-cert-code.entity';
import { NotificationToken } from '../notification-token/entities/notification-token.entity';
import { MapModule } from '../map/map.module';
import { OrganizationModule } from '../organization/organization.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, NotificationToken, AuthCertCode]),
    UserModule,
    MapModule,
    OrganizationModule,
    SubscriptionModule,
    /* .env 파일의 프로퍼티를 비동기로 로드하므로 factory 를 활용하여 .env 프로파티를 읽을 수 있도록 처리 */
    JwtModule.registerAsync({
      inject: [ConfigService],
      global: true,
      useFactory: (config: ConfigService) => {
        return {
          secret: config.get('JWT_SECRET'),
          signOptions: { expiresIn: '10y' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, SnsVerifyService, AppleAuthService],
})
export class AuthModule {}
