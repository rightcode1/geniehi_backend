import { ApiProperty } from '@nestjs/swagger';
import { Notice } from '../../entities/notice.entity';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateNoticeRequestDto {
  @ApiProperty({ description: '제목' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: '내용' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({ description: '전체 회원에게 알림 보내기', required: false })
  @IsOptional()
  @IsBoolean()
  notify?: boolean;

  toEntity() {
    return new Notice({ title: this.title, content: this.content });
  }
}
