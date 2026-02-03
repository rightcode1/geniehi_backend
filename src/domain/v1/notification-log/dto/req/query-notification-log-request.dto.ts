import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryNotificationLogRequestDto extends PageRequestDto {
  @ApiProperty({ description: '등록 시작날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '등록 종료날짜', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;

  @ApiProperty({ description: '검색어 (메시지)', required: false })
  @IsOptional()
  @IsString()
  readonly search?: string;
}
