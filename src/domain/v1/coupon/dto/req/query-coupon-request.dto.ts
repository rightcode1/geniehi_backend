import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';

export class QueryCouponRequestDto extends PageRequestDto {
  @ApiProperty({ description: '업체 고유키', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  companyId?: number;

  @ApiProperty({ description: '상태', enum: ['unused', 'used', 'expired'], required: false })
  @IsOptional()
  @IsString()
  @IsIn(['unused', 'used', 'expired'])
  status?: 'unused' | 'used' | 'expired';

  @ApiProperty({ description: '검색어', required: false })
  @IsOptional()
  @IsString()
  search?: string;
}
