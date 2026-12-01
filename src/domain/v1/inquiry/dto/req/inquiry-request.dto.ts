import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class CreateInquiryRequestDto {
  @ApiProperty({ description: '문의 내용 (1~1000자)' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Length(1, 1000, { message: '문의 내용은 1~1000자로 적어주세요.' })
  readonly content: string;
}

export class QueryInquiryRequestDto extends PageRequestDto {}

export class QueryInquiryAdminRequestDto extends PageRequestDto {
  @ApiProperty({ enum: ['WAITING', 'DONE'], required: false })
  @IsOptional()
  @IsIn(['WAITING', 'DONE'])
  readonly status?: 'WAITING' | 'DONE';
}

export class ReplyInquiryRequestDto {
  @ApiProperty({ description: '답변 내용' })
  @IsString()
  @Length(1, 3000)
  readonly replyContent: string;
}
