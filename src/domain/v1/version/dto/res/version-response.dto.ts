import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class VersionResponseDto {
  @ApiProperty({ description: '안드로이드 버전' })
  @Expose()
  aosVer: number;

  @ApiProperty({ description: '아이폰 버전' })
  @Expose()
  iosVer: number;
}
