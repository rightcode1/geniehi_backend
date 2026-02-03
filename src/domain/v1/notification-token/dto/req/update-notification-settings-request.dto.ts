import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateNotificationSettingsRequestDto {
  @ApiProperty({ description: '알림 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ description: '전체 알림 수신 여부', required: false })
  @IsBoolean()
  @IsOptional()
  allEnabled?: boolean;

  @ApiProperty({ description: '서비스 알림 수신 여부', required: false })
  @IsBoolean()
  @IsOptional()
  serviceEnabled?: boolean;
}
