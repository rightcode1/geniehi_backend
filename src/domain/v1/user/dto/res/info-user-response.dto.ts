import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { LocalTimeTransform } from '../../../../../shared/decorator/local-time-transform.decorator';
import { UserGenderEnum } from '../../enum/user-gender.enum';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';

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

  @ApiProperty({ description: '소속단체명', required: false })
  @Expose()
  affiliationName?: string;

  @ApiProperty({
    description: '소속 단체 id (단체 코드 등록 시)',
    required: false,
    nullable: true,
  })
  @Expose()
  organizationId?: number | null;

  @ApiProperty({ description: '소속 단체명', required: false })
  @Expose()
  organizationName?: string;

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

  // ✅ [추가] 관심 지역(상세용 배열)
  @ApiProperty({
    description: '관심 지역 목록',
    required: false,
    type: [String],
  })
  @Expose()
  @Transform(({ value }: { value: string[] }) => (!value ? [] : value))
  interestRegions?: string[];

  // ✅ [추가] 관심 지역(리스트용 "서울 강남구 등 2건")
  @ApiProperty({ description: '관심 지역 요약 라벨', required: false })
  @Expose()
  @Transform(({ value }: { value: string }) => value ?? '')
  interestRegionsLabel?: string;

  // ✅ [추가] 관심 카테고리(상세용 배열)
  @ApiProperty({
    description: '관심 카테고리 목록',
    required: false,
    type: [String],
  })
  @Expose()
  @Transform(({ value }: { value: string[] }) => (!value ? [] : value))
  interestCategories?: string[];

  // ✅ [추가] 관심 카테고리(리스트용 "뷰티 등 3건")
  @ApiProperty({ description: '관심 카테고리 요약 라벨', required: false })
  @Expose()
  @Transform(({ value }: { value: string }) => value ?? '')
  interestCategoriesLabel?: string;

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
