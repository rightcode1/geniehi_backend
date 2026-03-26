import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { NotificationToken } from '../../entities/notification-token.entity';

export class CreateNotificationTokenRequestDto {
  @ApiProperty({ description: '알림 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: '이전 알림 토큰(토큰 교체 시 관심지역 이관용)',
    required: false,
  })
  @IsOptional()
  @IsString()
  previousToken?: string;

  toEntity(userId?: number) {
    return new NotificationToken({
      userId,
      token: this.token,
    });
  }
}
