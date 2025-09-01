import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class SignInAuthRequestDto {
  @ApiProperty({ description: '계정' })
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: '패스워드' })
  @IsNotEmpty()
  password: string;
}
