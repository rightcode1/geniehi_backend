import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class RegionAdPreviewResponseDto {
  @ApiProperty({ description: '대상 토큰 수' })
  @Expose()
  targetCount: number;
}
