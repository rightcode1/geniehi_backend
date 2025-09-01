import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class NotificationTokenResponseDto {
  @ApiProperty({ description: '유저 고유키', required: false })
  @Expose()
  userId: number;

  @ApiProperty({ description: '알림 토큰' })
  @Expose()
  token: string;
}
