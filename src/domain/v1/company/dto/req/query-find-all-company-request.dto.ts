import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class QueryFindAllCompanyRequestDto extends PageRequestDto {
  @ApiProperty({ description: '등록 시작일자', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '등록 종료일자', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;

  @ApiProperty({ description: '카테고리', required: false })
  @IsOptional()
  @IsString()
  readonly category?: string;

  @ApiProperty({
    description: '검색 (업체명, 업체 설명, 주소)',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly search?: string;
}
