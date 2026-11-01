import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';

export class QueryPaymentRequestDto extends PageRequestDto {
  @ApiProperty({
    description: '상태 (paid: 결제 완료, refunded: 환불)',
    enum: ['paid', 'refunded'],
    required: false,
  })
  @IsOptional()
  @IsIn(['paid', 'refunded'])
  status?: 'paid' | 'refunded';

  @ApiProperty({
    description: '결제 플랫폼',
    enum: SubscriptionPlatformEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(SubscriptionPlatformEnum)
  platform?: SubscriptionPlatformEnum;

  @ApiProperty({
    description: '검색어 (회원 이름/아이디/전화번호, 업체명)',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: '결제일 시작 (YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: '결제일 끝 (YYYY-MM-DD, 당일 포함)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
