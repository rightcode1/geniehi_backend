import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class NotificationLogResponseDto {
  @ApiProperty({ description: '고유 ID' })
  @Expose()
  id: number;

  @ApiProperty({ description: '메시지' })
  @Expose()
  message: string;

  @ApiProperty({ description: '전송 수' })
  @Expose()
  count: number;

  @ApiProperty({ description: '등록일' })
  @Expose()
  createdAt: Date;
}
