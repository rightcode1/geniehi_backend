import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SendPushResponseDto {
  @ApiProperty({ description: '대상 유저 수' })
  @Expose()
  targetCount: number;

  @ApiProperty({ description: '성공 전송 수' })
  @Expose()
  successCount: number;

  @ApiProperty({ description: '실패 전송 수' })
  @Expose()
  failureCount: number;

  @ApiProperty({ description: '실패 코드 목록', required: false })
  @Expose()
  errorCodes?: string[];
}
