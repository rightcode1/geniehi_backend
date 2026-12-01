import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { QuestionModule } from '../question/question.module';
import { NotificationModule } from '../notification/notification.module';
import { AuthCertCode } from './entities/auth-cert-code.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CertCodeService } from './cert-code.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, AuthCertCode]),
    QuestionModule,
    NotificationModule,
    /* .env 파일의 프로퍼티를 비동기로 로드하므로 factory 를 활용하여 .env 프로파티를 읽을 수 있도록 처리 */
    JwtModule.registerAsync({
      inject: [ConfigService],
      global: true,
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: { expiresIn: '10y' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, CertCodeService],
})
export class AuthModule {}
