import { ApiProperty } from '@nestjs/swagger';
import { AuthCertCodeEnum } from '../../enum/auth-cert-code.enum';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { AuthCertCode } from '../../entities/auth-cert-code.entity';
import dayjs from 'dayjs';
import { CipherUtils } from '../../../../../shared/utils/cipher.utils';

export class CertCodeSendAuthRequestDto {
  @ApiProperty({ description: '타겟 휴대번호' })
  @IsString()
  @IsNotEmpty()
  tel: string;

  @ApiProperty({
    description: `인증타입 (${Object.keys(AuthCertCodeEnum) as any})`,
  })
  @IsEnum(AuthCertCodeEnum)
  type: AuthCertCodeEnum;

  async toEntity(val: { code: string }) {
    return new AuthCertCode({
      code: val.code,
      tel: await CipherUtils.encryptWithAES256CTR(this.tel),
      type: this.type,
      expireAt: dayjs().add(3, 'minute').toDate(),
    });
  }
}
