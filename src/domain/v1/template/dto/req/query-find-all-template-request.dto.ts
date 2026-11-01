import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
} from 'class-validator';

export class QueryFindAllTemplateRequestDto extends PageRequestDto {
  @ApiProperty({ description: '등록 시작날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '등록 종료날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;

  @ApiProperty({
    description: '검색어 (광고명)',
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

  @ApiProperty({
    description:
      '내 위치 위도. 경도와 함께 보내면 템플릿 위치(위도/경도)에서 제한거리 안에 있는 템플릿만 조회한다.',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  readonly latitude?: number;

  @ApiProperty({ description: '내 위치 경도', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  readonly longitude?: number;
}
