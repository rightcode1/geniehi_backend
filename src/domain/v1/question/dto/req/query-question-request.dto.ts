import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';
import { QuestionScopeEnum } from '../../enum/question-scope.enum';
import {
  AnswerSortEnum,
  MyQuestionStatusEnum,
  ReceivedQuestionStatusEnum,
} from '../../enum/question-status.enum';

export class QueryQuestionRequestDto extends PageRequestDto {
  @ApiProperty({ enum: QuestionCategoryEnum, required: false })
  @IsOptional()
  @IsEnum(QuestionCategoryEnum)
  readonly category?: QuestionCategoryEnum;

  @ApiProperty({ description: '내용 검색어', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  readonly keyword?: string;

  @ApiProperty({
    enum: QuestionScopeEnum,
    required: false,
    description:
      '받은 질문 목록에서 NETWORK/LOCAL 로 거를 때 쓴다. 홈·검색은 항상 동네 질문만 준다.',
  })
  @IsOptional()
  @IsEnum(QuestionScopeEnum)
  readonly scope?: QuestionScopeEnum;
}

export class QueryReceivedQuestionRequestDto extends QueryQuestionRequestDto {
  @ApiProperty({ enum: ReceivedQuestionStatusEnum, required: false })
  @IsOptional()
  @IsEnum(ReceivedQuestionStatusEnum)
  readonly status?: ReceivedQuestionStatusEnum;
}

export class QueryMyQuestionRequestDto extends PageRequestDto {
  @ApiProperty({ enum: MyQuestionStatusEnum, required: false })
  @IsOptional()
  @IsEnum(MyQuestionStatusEnum)
  readonly status?: MyQuestionStatusEnum;
}

export class QueryAnswerRequestDto extends PageRequestDto {
  @ApiProperty({ enum: AnswerSortEnum, required: false })
  @IsOptional()
  @IsEnum(AnswerSortEnum)
  readonly sort?: AnswerSortEnum;
}
