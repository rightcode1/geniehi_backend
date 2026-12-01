import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateBlockRequestDto {
  @ApiProperty({ description: '차단할 번호의 SHA-256 소문자 hex' })
  @Matches(/^[a-f0-9]{64}$/, { message: '잘못된 연락처 해시입니다.' })
  readonly telHash: string;

  @ApiProperty({ description: '표시용 이름' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readonly name: string;

  @ApiProperty({ description: '표시용 가린 번호 (예: 010-7712-****)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  readonly maskedTel: string;
}
