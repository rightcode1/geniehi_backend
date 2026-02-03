import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SendPushResponseDto {
  @ApiProperty({ description: '대상 토큰 수' })
  @Expose()
  targetCount: number;

  @ApiProperty({ description: '성공 전송 수' })
  @Expose()
  successCount: number;
}
