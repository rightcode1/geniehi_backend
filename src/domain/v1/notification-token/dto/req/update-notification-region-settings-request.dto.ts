import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class NotificationRegionSettingItemDto {
  @ApiProperty({ description: '지역' })
  @IsString()
  @IsNotEmpty()
  region: string;

  @ApiProperty({ description: '해당 지역 알림 수신 여부' })
  @IsBoolean()
  enabled: boolean;
}

export class UpdateNotificationRegionSettingsRequestDto {
  @ApiProperty({ description: '알림 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: '지역별 알림 설정',
    type: [NotificationRegionSettingItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NotificationRegionSettingItemDto)
  regions: NotificationRegionSettingItemDto[];
}
