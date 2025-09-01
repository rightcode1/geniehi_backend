import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class QueryUserFindUsernameRequestDto {
  @ApiProperty({ description: '인증된 연락처' })
  @IsString()
  @IsNotEmpty()
  tel: string;
}
