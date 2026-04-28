import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNotEmpty, IsString } from 'class-validator';

export class UpdateNotificationTokenLocationRequestDto {
  @ApiProperty({ description: '알림 토큰' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ description: '현재 위치 위도' })
  @Type(() => Number)
  @IsLatitude()
  latitude: number;

  @ApiProperty({ description: '현재 위치 경도' })
  @Type(() => Number)
  @IsLongitude()
  longitude: number;
}
