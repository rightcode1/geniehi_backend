import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../../../user/enum/user-gender.enum';
import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';
import { User } from '../../../user/entities/user.entity';
import { BcryptUtils } from '../../../../../shared/utils/bcrypt.utils';
import { CipherUtils } from '../../../../../shared/utils/cipher.utils';

const toText = (value: unknown) =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

const trimToUndefined = ({ value }: { value: unknown }) => {
  const text = toText(value).trim();
  return text.length > 0 ? text : undefined;
};

const toOptionalNumber = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return undefined;
  return Number(value);
};

/**
 * 업체 회원가입 (multipart/form-data)
 * 유저 정보 + 업체 정보를 함께 전달받으며, 업체 사진은 image 필드로 전달받는다.
 */
export class SignUpBusinessAuthRequestDto {
  @ApiProperty({ description: '계정' })
  @IsString()
  @IsNotEmpty()
  readonly username: string;

  @ApiProperty({
    description: `SNS 구분 (${Object.keys(SnsTypeEnum) as any})`,
    enum: SnsTypeEnum,
  })
  @IsEnum(SnsTypeEnum)
  readonly provider: SnsTypeEnum;

  @ApiProperty({
    description:
      'SNS 액세스 토큰. NAVER 는 필수, KAKAO 는 전달 시 검증(KAKAO_TOKEN_REQUIRED=true 이면 필수)하며, 서버가 SNS 서버에 조회하여 계정 소유자를 검증한다. APPLE 은 identityToken(JWT)을 필수로 전달한다.',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly snsAccessToken?: string;

  @ApiProperty({
    description:
      'Apple 로그인 authorizationCode (APPLE 계정만, 선택). 서버가 refresh token 으로 교환·보관하여 회원탈퇴 시 Apple 토큰 revoke 에 사용한다.',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly appleAuthorizationCode?: string;

  @ApiProperty({ description: '성별', enum: UserGenderEnum })
  @IsEnum(UserGenderEnum)
  readonly gender: UserGenderEnum;

  @ApiProperty({ description: '실명', required: false })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly name?: string;

  @ApiProperty({ description: '연락처', required: false })
  @Transform(trimToUndefined)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/^\d{3}\d{3,4}\d{4}$/)
  readonly tel?: string;

  @ApiProperty({ description: '업체명' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  readonly companyName: string;

  @ApiProperty({ description: '업체 카테고리' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  readonly companyCategory: string;

  @ApiProperty({ description: '업체 주소' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  readonly companyAddress: string;

  @ApiProperty({ description: '업체 상세 주소', required: false })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly companyAddressDetail?: string;

  @ApiProperty({
    description: '업체 대표자명 (선택). 미입력 시 SNS 실명(name)으로 등록한다.',
    required: false,
  })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly companyOwnerName?: string;

  @ApiProperty({ description: '업체 위도', required: false })
  @Transform(toOptionalNumber)
  @IsOptional()
  @IsNumber()
  readonly companyLatitude?: number;

  @ApiProperty({ description: '업체 경도', required: false })
  @Transform(toOptionalNumber)
  @IsOptional()
  @IsNumber()
  readonly companyLongitude?: number;

  @ApiProperty({ description: '업체 전화번호 (숫자만)' })
  @Transform(({ value }: { value: unknown }) =>
    toText(value).replace(/[^0-9]/g, ''),
  )
  @Matches(/^\d{8,12}$/, { message: '업체 전화번호를 확인해주세요.' })
  readonly companyTel: string;

  @ApiProperty({
    description:
      '단체 코드 (선택). 입력 시 구독 결제 없이 사업자 기능을 이용한다.',
    required: false,
  })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly organizationCode?: string;

  @ApiProperty({
    description:
      '[구독 결제 선택 시] 결제 플랫폼. 단체 코드가 없으면 구독 결제 정보가 필수이다.',
    enum: SubscriptionPlatformEnum,
    required: false,
  })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsEnum(SubscriptionPlatformEnum)
  readonly subscriptionPlatform?: SubscriptionPlatformEnum;

  @ApiProperty({
    description: '[구독 결제 - IOS] 거래 id (PurchaseDetails.purchaseID)',
    required: false,
  })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly subscriptionTransactionId?: string;

  @ApiProperty({
    description:
      '[구독 결제 - ANDROID] 구매 토큰 (PurchaseDetails.verificationData.serverVerificationData)',
    required: false,
  })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsString()
  readonly subscriptionPurchaseToken?: string;

  @ApiProperty({
    description: '업체 사진 (선택, 최대 5장, jpg/jpeg/png)',
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
  })
  @IsOptional()
  readonly image?: unknown;

  async toUserEntity() {
    return new User({
      username: `${this.provider}${this.username}`,
      password: await BcryptUtils.encrypt('rightcode1234!'),
      role: RoleEnum.BUSINESS,
      provider: this.provider,
      tel: await CipherUtils.encryptWithAES256CTR(this.tel ?? ''),
      name: this.name ?? '',
      gender: this.gender,
    });
  }
}
