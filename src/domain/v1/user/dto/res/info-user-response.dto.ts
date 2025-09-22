import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { LocalTimeTransform } from '../../../../../shared/decorator/local-time-transform.decorator';
import { UserGenderEnum } from '../../enum/user-gender.enum';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
import { Company } from '../../../company/entities/company.entity';

export class InfoUserResponseDto {
  @ApiProperty({ description: '유저 고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: 'SNS 타입' })
  @Expose()
  provider: string;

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

  @ApiProperty({ description: '성별', enum: UserGenderEnum })
  @Expose()
  gender: UserGenderEnum;

  @ApiProperty({ description: '업체 정보', required: false })
  @Expose()
  @Type(() => CompanyResponseDto)
  @Transform(({ value }: { value: CompanyResponseDto[] }) =>
    !value ? [] : value,
  )
  companies: CompanyResponseDto[];

  @ApiProperty({ description: '활성화 여부' })
  @Expose()
  isActive: boolean;

  @ApiProperty({ description: '블랙 여부' })
  @Expose()
  isBlacked: boolean;

  @ApiProperty({ description: '푸시 여부' })
  @Expose()
  isPush: boolean;

  @ApiProperty({ description: '가입일' })
  @Expose()
  @LocalTimeTransform()
  createdAt: Date;
}
