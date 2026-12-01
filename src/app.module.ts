import { Module } from '@nestjs/common';
import { HealthModule } from './core/health/health.module';
import { ConfigModule } from '@nestjs/config';
import { validate } from './core/validator/env.validator';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as process from 'node:process';
import { AuthModule } from './domain/v1/auth/auth.module';
import { UserModule } from './domain/v1/user/user.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './shared/guard/auth.guard';
import { RolesGuard } from './shared/guard/role.guard';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import * as fs from 'node:fs';
import { NoticeModule } from './domain/v1/notice/notice.module';
import { FirebaseAdminModule } from './shared/lib/firebase-admin/firebase-admin.module';
import { VersionModule } from './domain/v1/version/version.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TaskModule } from './shared/scheduler/task.module';
import { TermsModule } from './domain/v1/terms/terms.module';
import { InquiryModule } from './domain/v1/inquiry/inquiry.module';
import { MapModule } from './domain/v1/map/map.module';
import { ContactModule } from './domain/v1/contact/contact.module';
import { QuestionModule } from './domain/v1/question/question.module';
import { NotificationModule } from './domain/v1/notification/notification.module';

// NODE_ENV 미지정 시 로컬 DB 를 사용한다. (s3.utils.ts 의 기본값과 동일해야 한다)
// dev 환경은 운영 DB 를 가리키고 synchronize 가 켜져 있으므로, 명시적으로 지정한 경우에만 사용한다.
const nodeEnv = process.env.NODE_ENV ?? 'local';
process.env.NODE_ENV = nodeEnv;

@Module({
  imports: [
    HealthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      // 운영 서버는 ENV_FILE 로 저장소 밖의 설정 파일을 지정한다. (git pull 로 덮어쓰이지 않도록)
      envFilePath: process.env.ENV_FILE ?? `./src/.env.${nodeEnv}`,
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
      // RDS 처럼 SSL 접속이 필요한 DB 일 때만 DATABASE_SSL=true 로 켠다. (EC2 안의 Postgres 는 끈다)
      ssl:
        process.env.DATABASE_SSL === 'true'
          ? {
              // 다운로드한 인증서 파일 경로 추가
              ca: fs.readFileSync('./src/global-bundle.pem'),
            }
          : undefined,
      extra:
        process.env.DATABASE_SSL === 'true'
          ? {
              // SSL 연결을 강제 설정
              ssl: { rejectUnauthorized: false },
            }
          : undefined,

      // 운영 DB 를 실수로 바꾸지 않도록 DATABASE_SYNCHRONIZE=true 일 때만 스키마를 자동 반영한다.
      synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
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
    AuthModule,
    UserModule,
    NoticeModule,
    VersionModule,
    TermsModule,
    InquiryModule,
    MapModule,
    ContactModule,
    QuestionModule,
    NotificationModule,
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
