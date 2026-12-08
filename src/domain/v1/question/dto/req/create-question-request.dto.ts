import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';
import {
  LOCAL_RADIUS_OPTIONS,
  QuestionScopeEnum,
} from '../../enum/question-scope.enum';

const toNumber = ({ value }: { value: unknown }) =>
  value === undefined || value === null || value === ''
    ? undefined
    : Number(value);

export class CreateQuestionRequestDto {
  @ApiProperty({ description: '내용 (1~500자)' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Length(1, 500, { message: '질문은 1~500자로 적어주세요.' })
  readonly content: string;

  @ApiProperty({ enum: QuestionCategoryEnum })
  @IsEnum(QuestionCategoryEnum, { message: '카테고리를 선택해주세요.' })
  readonly category: QuestionCategoryEnum;

  @ApiProperty({
    enum: QuestionScopeEnum,
    required: false,
    description:
      'NETWORK(기본): 지인망 1/2촌 | LOCAL: 지인이 아니어도 질문 위치 반경 안의 사용자',
  })
  @IsOptional()
  @IsEnum(QuestionScopeEnum, { message: '전달 대상을 다시 선택해주세요.' })
  readonly scope?: QuestionScopeEnum;

  @ApiProperty({
    description: '전달 범위 1(1촌) | 2(2촌까지). scope=NETWORK 일 때 필수',
    enum: [1, 2],
    required: false,
  })
  @ValidateIf(
    (o: CreateQuestionRequestDto) => o.scope !== QuestionScopeEnum.LOCAL,
  )
  @Transform(toNumber)
  @IsIn([1, 2], { message: '전달 범위는 1 또는 2입니다.' })
  readonly degree?: 1 | 2;

  @ApiProperty({
    description: '질문 위치 위도 (scope=LOCAL 필수)',
    required: false,
  })
  @ValidateIf(
    (o: CreateQuestionRequestDto) => o.scope === QuestionScopeEnum.LOCAL,
  )
  @Transform(toNumber)
  @IsNumber({}, { message: '현재 위치를 확인해주세요.' })
  @Min(-90, { message: '현재 위치를 확인해주세요.' })
  @Max(90, { message: '현재 위치를 확인해주세요.' })
  readonly latitude?: number;

  @ApiProperty({
    description: '질문 위치 경도 (scope=LOCAL 필수)',
    required: false,
  })
  @ValidateIf(
    (o: CreateQuestionRequestDto) => o.scope === QuestionScopeEnum.LOCAL,
  )
  @Transform(toNumber)
  @IsNumber({}, { message: '현재 위치를 확인해주세요.' })
  @Min(-180, { message: '현재 위치를 확인해주세요.' })
  @Max(180, { message: '현재 위치를 확인해주세요.' })
  readonly longitude?: number;

  @ApiProperty({
    description: '동네 반경 km (scope=LOCAL, 기본 3)',
    enum: LOCAL_RADIUS_OPTIONS,
    required: false,
  })
  @IsOptional()
  @Transform(toNumber)
  @IsIn([...LOCAL_RADIUS_OPTIONS], {
    message: '반경은 1, 3, 5km 중에서 골라주세요.',
  })
  readonly radiusKm?: number;
}
