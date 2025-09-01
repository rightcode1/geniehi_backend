import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { LocalTimeTransform } from '../../../../../shared/decorator/local-time-transform.decorator';

export class InfoUserResponseDto {
  @ApiProperty({ description: '유저 고유키' })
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

  @ApiProperty({ description: '일 급여' })
  @Expose()
  pay: number;

  @ApiProperty({ description: '출고관리 권한' })
  @Expose()
  isPermissionRelease: boolean;

  @ApiProperty({ description: '반품관리 권한' })
  @Expose()
  isPermissionReturn: boolean;

  @ApiProperty({ description: '지출관리 권한' })
  @Expose()
  isPermissionOutcome: boolean;

  @ApiProperty({ description: '전달사항 권한' })
  @Expose()
  isPermissionReport: boolean;

  @ApiProperty({ description: '회사 지출관리 권한' })
  @Expose()
  isPermissionCompanyOutcome: boolean;

  @ApiProperty({ description: '메모', required: false })
  @Expose()
  memo: string | null;

  @ApiProperty({ description: '활성화 여부' })
  @Expose()
  active: boolean;

  @ApiProperty({ description: '푸시 여부' })
  @Expose()
  isPush: boolean;

  @ApiProperty({ description: '가입일' })
  @Expose()
  @LocalTimeTransform()
  createdAt: Date;
}
