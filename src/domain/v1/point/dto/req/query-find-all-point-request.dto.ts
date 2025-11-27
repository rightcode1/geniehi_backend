import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryFindAllPointRequestDto extends PageRequestDto {
  @ApiProperty({ description: '등록 시작일자', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '등록 종료일자', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;

  @ApiProperty({ description: '토큰', required: false })
  @IsOptional()
  @IsString()
  readonly token?: string;

  @ApiProperty({
    description: '유저 ID',
    required: false,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  readonly userId?: number;

  @ApiProperty({
    description: '검색 (업체명, 업체 설명, 주소)',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly search?: string;
}
