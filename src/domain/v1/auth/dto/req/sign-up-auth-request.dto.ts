import { ApiProperty } from '@nestjs/swagger';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { User } from '../../../user/entities/user.entity';
import { BcryptUtils } from '../../../../../shared/utils/bcrypt.utils';
import { CipherUtils } from '../../../../../shared/utils/cipher.utils';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../../../user/enum/user-gender.enum';

export class SignUpAuthRequestDto {
  @ApiProperty({ description: '계정' })
  @IsString()
  @IsNotEmpty()
  readonly username: string;

  // @ApiProperty({ description: '패스워드' })
  // @IsString()
  // @IsNotEmpty()
  // @MinLength(8)
  // @MaxLength(20)
  // readonly password: string;

  @ApiProperty({
    description: `권한 (${Object.keys(RoleEnum) as any})`,
    enum: RoleEnum,
  })
  @IsEnum(RoleEnum)
  readonly role: RoleEnum;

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

  @ApiProperty({ description: '연락처', required: false })
  @Transform(({ value }) => {
    const text = (value ?? '').toString().trim();
    return text.length > 0 ? text : undefined;
  })
  @ValidateIf((_, value) => value !== undefined && value !== null && value !== '')
  @IsString()
  @Matches(/^\d{3}\d{3,4}\d{4}$/)
  readonly tel?: string;

  @ApiProperty({ description: '실명', required: false })
  @Transform(({ value }) => {
    const text = (value ?? '').toString().trim();
    return text.length > 0 ? text : undefined;
  })
  @ValidateIf((_, value) => value !== undefined && value !== null && value !== '')
  @IsString()
  readonly name?: string;

  @ApiProperty({ description: '소속단체명', required: false })
  @ValidateIf((_, value) => value !== undefined && value !== null && value !== '')
  @IsString()
  readonly affiliationName?: string;

  @ApiProperty({ description: '성별', enum: UserGenderEnum })
  @IsEnum(UserGenderEnum)
  readonly gender: UserGenderEnum;

  async toEntity() {
    return new User({
      username: `${this.provider}${this.username}`,
      password: await BcryptUtils.encrypt('rightcode1234!'),
      role: this.role,
      provider: this.provider,
      tel: await CipherUtils.encryptWithAES256CTR(this.tel?.trim() || ''),
      name: this.name?.trim() || '',
      gender: this.gender,
      affiliationName: this.affiliationName?.trim() || undefined,
    });
  }
}
