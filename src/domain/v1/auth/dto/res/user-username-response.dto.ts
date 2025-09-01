import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class UserUsernameResponseDto {
  @ApiProperty({ description: '찾은 계정' })
  @Expose()
  username: string;
}
