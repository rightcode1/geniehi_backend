import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class NotificationRegionSettingResponseDto {
  @ApiProperty({ description: '지역' })
  @Expose()
  region: string;

  @ApiProperty({ description: '해당 지역 알림 수신 여부' })
  @Expose()
  enabled: boolean;
}

export class NotificationSettingsResponseDto {
  @ApiProperty({ description: '알림 토큰' })
  @Expose()
  token: string;

  @ApiProperty({ description: '전체 알림 수신 여부' })
  @Expose()
  allEnabled: boolean;

  @ApiProperty({ description: '서비스 알림 수신 여부' })
  @Expose()
  serviceEnabled: boolean;

  @ApiProperty({
    description: '지역별 알림 설정',
    type: [NotificationRegionSettingResponseDto],
  })
  @Expose()
  @Type(() => NotificationRegionSettingResponseDto)
  regions: NotificationRegionSettingResponseDto[];
}
