import { ApiProperty } from '@nestjs/swagger';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { User } from '../../../user/entities/user.entity';
import { BcryptUtils } from '../../../../../shared/utils/bcrypt.utils';
import { CipherUtils } from '../../../../../shared/utils/cipher.utils';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';

export class SignUpAuthRequestDto {
  @ApiProperty({ description: '계정' })
  @IsString()
  @IsNotEmpty()
  readonly username: string;

  @ApiProperty({ description: '패스워드' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(20)
  readonly password: string;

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

  @ApiProperty({ description: '연락처' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{3}\d{3,4}\d{4}$/)
  readonly tel: string;

  @ApiProperty({ description: '실명' })
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty({ description: '성별' })
  @IsOptional()
  @IsString()
  readonly gender: string | null;

  async toEntity() {
    return new User({
      username: this.username,
      password: await BcryptUtils.encrypt(this.password),
      role: this.role,
      provider: this.provider,
      tel: await CipherUtils.encryptWithAES256CTR(this.tel),
      name: this.name,
      gender: this.gender,
    });
  }
}
