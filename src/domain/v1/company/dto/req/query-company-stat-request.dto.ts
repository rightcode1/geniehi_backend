import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class QueryCompanyStatRequestDto {
  @ApiProperty({ description: '시작일(YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsDateString()
  readonly startDate?: string;

  @ApiProperty({ description: '종료일(YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsDateString()
  readonly endDate?: string;
}
