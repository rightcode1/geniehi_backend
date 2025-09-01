import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { NotificationToken } from '../../entities/notification-token.entity';

export class CreateNotificationTokenRequestDto {
  @ApiProperty({ description: '알림 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;

  toEntity(userId?: number) {
    return new NotificationToken({
      userId,
      ...this,
    });
  }
}
