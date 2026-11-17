import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SignInAuthRequestDto {
  @ApiProperty({ description: '계정' })
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: '패스워드' })
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    description:
      'SNS 액세스 토큰. NAVER 계정은 필수, KAKAO 계정은 전달 시 검증(KAKAO_TOKEN_REQUIRED=true 이면 필수)하며, 서버가 SNS 서버에 조회하여 계정 소유자를 검증한다. APPLE 계정은 identityToken(JWT)을 필수로 전달한다.',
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
}
