import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class QueryFindAllDiscountRequestDto extends PageRequestDto {
  @ApiProperty({ description: '업체 고유키', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly companyId?: number;

  @ApiProperty({ description: '등록 시작날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '등록 종료날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;

  @ApiProperty({ description: '1차 카테고리 (, 구분)', required: false })
  @IsOptional()
  @IsString()
  readonly category1?: string;

  @ApiProperty({ description: '2차 카테고리 (, 구분)', required: false })
  @IsOptional()
  @IsString()
  readonly category2?: string;

  @ApiProperty({
    description: '검색어 (업체명, 할인명, 할인 내용)',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiProperty({
    description: '지역명 (예: 제주도 전체, 제주특별자치도 제주시)',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly region?: string;
}
