import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class NotificationInboxTokenRequestDto {
  @ApiProperty({ description: '이 기기의 FCM 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;
}
