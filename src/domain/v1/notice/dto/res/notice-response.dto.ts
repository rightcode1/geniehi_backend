import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class NoticeResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '제목' })
  @Expose()
  title: string;

  @ApiProperty({ description: '내용' })
  @Expose()
  content: string;

  @ApiProperty({ description: '등록일 (ISO 8601)' })
  @Expose()
  createdAt: Date;
}
