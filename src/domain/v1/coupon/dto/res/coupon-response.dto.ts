import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';

export class CouponResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '업체 고유키' })
  @Expose()
  companyId: number;

  @ApiProperty({ description: '업체', required: false })
  @Expose()
  @Type(() => CompanyResponseDto)
  company?: CompanyResponseDto;

  @ApiProperty({ description: '쿠폰명' })
  @Expose()
  name: string;

  @ApiProperty({ description: '쿠폰 종류' })
  @Expose()
  type: string;

  @ApiProperty({ description: '반경 km', required: false })
  @Expose()
  distanceKm?: number | null;

  @ApiProperty({ description: '전국 쿠폰 여부' })
  @Expose()
  isNationwide: boolean;

  @ApiProperty({ description: '시작일' })
  @Expose()
  startAt: Date;

  @ApiProperty({ description: '마감일' })
  @Expose()
  endAt: Date;

  @ApiProperty({ description: '사용일', required: false })
  @Expose()
  usedAt?: Date | null;

  @ApiProperty({ description: '상태' })
  @Expose()
  status: '사용전' | '사용완료' | '기간 만료';
}
