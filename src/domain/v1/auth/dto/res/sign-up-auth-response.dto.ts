import { ApiProperty } from '@nestjs/swagger';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { Expose } from 'class-transformer';

export class SignUpAuthResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '계정' })
  @Expose()
  username: string;

  @ApiProperty({ description: '권한' })
  @Expose()
  role: RoleEnum;

  @ApiProperty({ description: '연락처' })
  @Expose()
  tel: string;

  @ApiProperty({ description: '실명' })
  @Expose()
  name: string;

  @ApiProperty({ description: '생년월일' })
  @Expose()
  birth: string;

  @ApiProperty({ description: '활성화 여부' })
  @Expose()
  isActive: boolean;
}
