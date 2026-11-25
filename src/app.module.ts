import { Module } from '@nestjs/common';
import { HealthModule } from './core/health/health.module';
import { ConfigModule } from '@nestjs/config';
import { validate } from './core/validator/env.validator';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as process from 'node:process';
import { ExampleModule } from './domain/v1/example/example.module';
import { AuthModule } from './domain/v1/auth/auth.module';
import { UserModule } from './domain/v1/user/user.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './shared/guard/auth.guard';
import { RolesGuard } from './shared/guard/role.guard';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import * as fs from 'node:fs';
import { NoticeModule } from './domain/v1/notice/notice.module';
import { FirebaseAdminModule } from './shared/lib/firebase-admin/firebase-admin.module';
import { NotificationTokenModule } from './domain/v1/notification-token/notification-token.module';
import { VersionModule } from './domain/v1/version/version.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TaskModule } from './shared/scheduler/task.module';
import { CompanyModule } from './domain/v1/company/company.module';
import { DiscountModule } from './domain/v1/discount/discount.module';
import { BannerModule } from './domain/v1/banner/banner.module';
import { TermsModule } from './domain/v1/terms/terms.module';
import { TemplateModule } from './domain/v1/template/template.module';
import { InterestModule } from './domain/v1/interest/interest.module';
import { InquiryModule } from './domain/v1/inquiry/inquiry.module';
import { PointModule } from './domain/v1/point/point.module';
import { SubscriptionModule } from './domain/v1/subscription/subscription.module';
import { OrganizationModule } from './domain/v1/organization/organization.module';
import { AreaModule } from './domain/v1/area/area.module';
import { NotificationLogModule } from './domain/v1/notification-log/notification-log.module';
import { NotificationInboxModule } from './domain/v1/notification-inbox/notification-inbox.module';
import { MapModule } from './domain/v1/map/map.module';
import { CouponModule } from './domain/v1/coupon/coupon.module';
import { PaymentModule } from './domain/v1/payment/payment.module';

// NODE_ENV 미지정 시 로컬 DB 를 사용한다. (s3.utils.ts 의 기본값과 동일해야 한다)
// dev 환경은 운영 DB 를 가리키고 synchronize 가 켜져 있으므로, 명시적으로 지정한 경우에만 사용한다.
const nodeEnv = process.env.NODE_ENV ?? 'local';
process.env.NODE_ENV = nodeEnv;

@Module({
  imports: [
    HealthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `./src/.env.${nodeEnv}`,
      validate,
    }),
    TypeOrmModule.forRoot({
      timezone: 'Asia/Seoul',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      type: process.env.DATABASE_TYPE as any,
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true,
      logging: nodeEnv !== 'prod',
      ssl: ['prod', 'dev'].includes(nodeEnv)
        ? {
            // 다운로드한 인증서 파일 경로 추가
            ca: fs.readFileSync('./src/global-bundle.pem'),
          }
        : undefined,
      extra: ['prod', 'dev'].includes(nodeEnv)
        ? {
            // SSL 연결을 강제 설정
            ssl: { rejectUnauthorized: false },
          }
        : undefined,

      // synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
      synchronize: true,
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'default',
          ttl: 10000,
          limit: 50,
        },
      ],
    }),
    ScheduleModule.forRoot({}),
    TaskModule,
    FirebaseAdminModule,
    ExampleModule,
    AuthModule,
    UserModule,
    NoticeModule,
    NotificationTokenModule,
    VersionModule,
    CompanyModule,
    DiscountModule,
    BannerModule,
    TermsModule,
    TemplateModule,
    InterestModule,
    InquiryModule,
    NotificationLogModule,
    NotificationInboxModule,
    PointModule,
    SubscriptionModule,
    OrganizationModule,
    AreaModule,
    MapModule,
    CouponModule,
    PaymentModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
