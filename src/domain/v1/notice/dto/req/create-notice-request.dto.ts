import { ApiProperty } from '@nestjs/swagger';
import { Notice } from '../../entities/notice.entity';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateNoticeRequestDto {
  @ApiProperty({ description: '제목' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: '내용' })
  @IsNotEmpty()
  @IsString()
  content: string;

  toEntity() {
    return new Notice({
      ...this,
    });
  }
}
