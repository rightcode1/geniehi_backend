import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { AuthCertCodeEnum } from '../../enum/auth-cert-code.enum';
import { TelUtils } from '../../../../../shared/utils/tel.utils';

export const TEL_MESSAGE = '휴대폰 번호를 확인해주세요.';

export class CertCodeSendRequestDto {
  @ApiProperty({ description: '휴대폰 번호 (숫자만, 예: 01012345678)' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? TelUtils.normalize(value) : value,
  )
  @Matches(/^01[016789]\d{7,8}$/, { message: TEL_MESSAGE })
  readonly tel: string;

  @ApiProperty({ enum: AuthCertCodeEnum })
  @IsEnum(AuthCertCodeEnum)
  readonly type: AuthCertCodeEnum;
}
