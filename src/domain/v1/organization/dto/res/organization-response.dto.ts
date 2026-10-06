import { ApiProperty } from '@nestjs/swagger';

export class OrganizationResponseDto {
  @ApiProperty({ description: '단체 id' })
  id: number;

  @ApiProperty({ description: '단체명' })
  name: string;

  @ApiProperty({ description: '단체 코드' })
  code: string;

  @ApiProperty({ description: '계약 수' })
  contractCount: number;

  @ApiProperty({ description: '사용 수 (단체 코드를 등록한 유저 수)' })
  usedCount: number;

  @ApiProperty({ description: '생성 일시' })
  createdAt: Date;
}

export class OrganizationCodeResponseDto {
  @ApiProperty({ description: '단체 id' })
  id: number;

  @ApiProperty({ description: '단체명' })
  name: string;
}

export class OrganizationAdHistoryResponseDto {
  @ApiProperty({ description: '내역 id' })
  id: number;

  @ApiProperty({ description: '유저 id' })
  userId: number;

  @ApiProperty({ description: '유저 이름', required: false })
  userName?: string;

  @ApiProperty({ description: '유저 계정', required: false })
  username?: string;

  @ApiProperty({ description: '업체명', required: false })
  companyName?: string;

  @ApiProperty({ description: '할인명' })
  discountName: string;

  @ApiProperty({ description: '광고 방식 (radius/dong)' })
  adType: string;

  @ApiProperty({ description: '발송 대상 (반경/지역)' })
  targetLabel: string;

  @ApiProperty({ description: '대상 수' })
  targetCount: number;

  @ApiProperty({ description: '발송 성공 수' })
  successCount: number;

  @ApiProperty({ description: '발송 일시' })
  createdAt: Date;
}
