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

export class OrganizationCouponResponseDto {
  @ApiProperty({ description: '쿠폰 id' })
  id: number;

  @ApiProperty({ description: '단체 id' })
  organizationId: number;

  @ApiProperty({ description: '단체명', required: false })
  organizationName?: string;

  @ApiProperty({ description: '쿠폰명' })
  name: string;

  @ApiProperty({ description: '쿠폰 종류' })
  type: string;

  @ApiProperty({ description: '반경 km', required: false })
  distanceKm?: number | null;

  @ApiProperty({ description: '전국 쿠폰 여부' })
  isNationwide: boolean;

  @ApiProperty({ description: '시작일' })
  startAt: Date;

  @ApiProperty({ description: '마감일' })
  endAt: Date;

  @ApiProperty({
    description:
      '상태 (관리자: 시작 전/진행 중/기간 만료, 앱: 사용 가능한 쿠폰만 내려주며 사용전)',
  })
  status: string;

  @ApiProperty({ description: '인당 사용 개수' })
  perUserLimit: number;

  @ApiProperty({
    description: '총 사용 횟수 (관리자 조회 시)',
    required: false,
  })
  usedCount?: number;

  @ApiProperty({
    description: '사용한 회원 수 (관리자 조회 시)',
    required: false,
  })
  usedUserCount?: number;

  @ApiProperty({
    description: '내가 남은 사용 횟수 (앱 조회 시)',
    required: false,
  })
  remainingCount?: number;

  @ApiProperty({ description: '등록 일시' })
  createdAt: Date;
}

export class OrganizationCouponUseResponseDto {
  @ApiProperty({ description: '사용 내역 id' })
  id: number;

  @ApiProperty({ description: '유저 id' })
  userId: number;

  @ApiProperty({ description: '유저 이름', required: false })
  userName?: string;

  @ApiProperty({ description: '유저 계정', required: false })
  username?: string;

  @ApiProperty({ description: '업체명', required: false })
  companyName?: string;

  @ApiProperty({ description: '할인명', required: false })
  discountName?: string;

  @ApiProperty({ description: '발송 대상 (반경/지역)', required: false })
  targetLabel?: string;

  @ApiProperty({ description: '대상 수', required: false })
  targetCount?: number;

  @ApiProperty({ description: '발송 성공 수', required: false })
  successCount?: number;

  @ApiProperty({ description: '사용 일시' })
  usedAt: Date;
}

export class OrganizationMemberCompanyDto {
  @ApiProperty({ description: '업체 id' })
  id: number;

  @ApiProperty({ description: '업체명' })
  name: string;
}

export class OrganizationMemberResponseDto {
  @ApiProperty({ description: '유저 id' })
  userId: number;

  @ApiProperty({ description: '유저 계정' })
  username: string;

  @ApiProperty({ description: '유저 이름' })
  name: string;

  @ApiProperty({ description: '전화번호' })
  tel: string;

  @ApiProperty({ description: '단체 코드 등록일', required: false })
  organizationJoinedAt?: Date | null;

  @ApiProperty({
    description: '유저의 업체 목록',
    type: [OrganizationMemberCompanyDto],
  })
  companies: OrganizationMemberCompanyDto[];
}
