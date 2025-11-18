import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Inquiry } from '../../entities/inquiry.entity';

export class CreateInquiryRequestDto {
  @ApiProperty({ description: '유저 토큰' })
  @IsString()
  readonly token: string;

  @ApiProperty({ description: '제목' })
  @IsString()
  @IsNotEmpty()
  readonly title: string;

  @ApiProperty({ description: '내용' })
  @IsString()
  readonly content: string;

  @ApiProperty({ description: '답변 제목' })
  @IsString()
  @IsOptional()
  readonly replyTitle: string;

  @ApiProperty({ description: '답변 내용' })
  @IsString()
  @IsOptional()
  readonly replyContent: string;

  @ApiProperty({ description: '답변 일자' })
  @IsString()
  @IsOptional()
  readonly replyDate: string;

  toEntity() {
    const entity = new Inquiry();

    entity.token = this.token;
    entity.title = this.title;
    entity.content = this.content;

    return entity;
  }
}
