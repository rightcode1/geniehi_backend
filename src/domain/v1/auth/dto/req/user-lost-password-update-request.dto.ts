import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class UserLostPasswordUpdateRequestDto {
  @ApiProperty({ description: '인증을 수행한 연락처' })
  @IsString()
  @IsNotEmpty()
  tel: string;

  @ApiProperty({ description: '변경하려는 계정' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: '변경할 비밀번호' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(20)
  updatedPassword: string;
}
