import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ResponseInterceptor } from './core/interceptor/response.interceptor';
import { GlobalExceptionFilter } from './core/filter/global-exception.filter';
import { LoggingInterceptor } from './core/interceptor/logging.interceptor';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { initializeApp } from 'firebase-admin/app';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {});

  /*
   * Nginx 뒤에서 실행되므로 X-Forwarded-For 의 실제 접속 IP 를 쓴다.
   * 이 설정이 없으면 모든 요청이 127.0.0.1 로 잡혀, 인증번호 요청 제한(분당 5회)이 전체 사용자에게 함께 걸린다.
   */
  app.set('trust proxy', 1);

  /*
   * 연락처 동기화는 번호 해시(67바이트)를 최대 10,000개 보낸다. (약 670KB)
   * 기본 제한(100KB)이면 연락처가 1,500개쯤 넘는 사용자의 동기화가 실패한다.
   */
  app.useBodyParser('json', { limit: '1mb' });

  /* Swagger Initialize */
  const config = new DocumentBuilder()
    .setTitle(process.env.PROJECT_NAME ?? 'Unknwon Project')
    .setDescription(
      `NestJS ${process.env.PROJECT_NAME ?? 'Unknown Project'} API 문서입니다.`,
    )
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('apidoc', app, documentFactory, {
    swaggerOptions: {
      docExpansion: 'none',
    },
  });

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  /* Apply helmet */
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.enableCors({ origin: true, credentials: true });

  /**
   * Enable shutdown hooks
   *
   * NOTE:
   *  enableShutdownHooks consumes memory by starting listeners.
   *  In cases where you are running multiple Nest apps in a single Node process (e.g., when running parallel tests with Jest),
   *  Node may complain about excessive listener processes.
   *  For this reason, enableShutdownHooks is not enabled by default.
   *  Be aware of this condition when you are running multiple instances in a single Node process.
   *
   *                                                                                quoted from NestJS Docs
   */
  app.enableShutdownHooks();

  /* Add global response interceptor */
  app.useGlobalInterceptors(new ResponseInterceptor());

  /* Add global logging interceptor */
  app.useGlobalInterceptors(new LoggingInterceptor());

  /* Add global exception filter */
  app.useGlobalFilters(new GlobalExceptionFilter());

  /* Apply class validator */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  /* 쿠키 세팅 (스웨거 로그인을 위함) */
  app.use(cookieParser(process.env.COOKIE_SECRET));

  await app.listen(process.env.PROJECT_PORT ?? 3000);
}
bootstrap();
