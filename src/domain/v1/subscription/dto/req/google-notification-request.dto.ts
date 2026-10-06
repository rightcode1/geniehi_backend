import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

/** Google Cloud Pub/Sub 푸시(실시간 개발자 알림) 요청 본문 */
export class GoogleNotificationRequestDto {
  @ApiProperty({
    description: 'Pub/Sub 메시지 ({ data: base64, messageId, ... })',
  })
  @IsObject()
  readonly message: {
    data?: string;
    messageId?: string;
    [key: string]: unknown;
  };

  @ApiProperty({ description: 'Pub/Sub 구독 이름', required: false })
  @IsOptional()
  @IsString()
  readonly subscription?: string;

  @ApiProperty({ description: '전송 시도 횟수', required: false })
  @IsOptional()
  @IsNumber()
  readonly deliveryAttempt?: number;
}
