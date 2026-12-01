import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { TelUtils } from '../../../../../shared/utils/tel.utils';
import { TEL_MESSAGE } from './cert-code-send-request.dto';

export class SignInRequestDto {
  @ApiProperty({ description: '휴대폰 번호' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? TelUtils.normalize(value) : value,
  )
  @Matches(/^01[016789]\d{7,8}$/, { message: TEL_MESSAGE })
  readonly tel: string;

  @ApiProperty({ description: '인증번호 6자리' })
  @Matches(/^\d{6}$/, { message: '인증번호 6자리를 입력해주세요.' })
  readonly code: string;
}

export class SignUpRequestDto extends SignInRequestDto {
  @ApiProperty({
    description: '새 질문·답변 알림 받기 (선택 약관)',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  readonly agreePush?: boolean;
}

export class SignOutRequestDto {
  @ApiProperty({ description: '지울 FCM 토큰', required: false })
  @IsOptional()
  @IsString()
  readonly fcmToken?: string;
}
