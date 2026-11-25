import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class NotificationInboxResponseDto {
  @ApiProperty({ description: '고유 ID' })
  @Expose()
  id: number;

  @ApiProperty({ description: 'admin | discount | inquiry' })
  @Expose()
  category: string;

  @ApiProperty({ description: '제목' })
  @Expose()
  title: string;

  @ApiProperty({ description: '내용' })
  @Expose()
  body: string;

  @ApiProperty({ description: '푸시 data (화면 이동용)', required: false })
  @Expose()
  data: Record<string, string> | null;

  @ApiProperty({ description: '읽음 여부' })
  @Expose()
  read: boolean;

  @ApiProperty({ description: '수신일' })
  @Expose()
  createdAt: Date;
}

export class NotificationInboxUnreadCountResponseDto {
  @ApiProperty({ description: '읽지 않은 알림 수' })
  @Expose()
  count: number;
}
