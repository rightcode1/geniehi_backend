import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SignInAuthResponseDto {
  @ApiProperty({ description: '토큰' })
  @Expose()
  accessToken: string;
}
