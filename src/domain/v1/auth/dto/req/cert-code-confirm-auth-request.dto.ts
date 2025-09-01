import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CertCodeConfirmAuthRequestDto {
  @ApiProperty({ description: '인증할 휴대번호' })
  @IsString()
  @IsNotEmpty()
  readonly tel: string;

  @ApiProperty({ description: '인증할 휴대번호' })
  @IsString()
  @IsNotEmpty()
  readonly code: string;
}
