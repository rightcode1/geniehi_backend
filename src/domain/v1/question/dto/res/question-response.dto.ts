import { ApiProperty } from '@nestjs/swagger';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';
import { QuestionScopeEnum } from '../../enum/question-scope.enum';

export class QuestionListItemResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: QuestionCategoryEnum }) category: QuestionCategoryEnum;
  @ApiProperty() content: string;
  @ApiProperty({ type: [String] }) imageUrls: string[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() expiresAt: Date;
  @ApiProperty() isExpired: boolean;
  @ApiProperty() viewCount: number;
  @ApiProperty() answerCount: number;
  @ApiProperty() recipientCount: number;
  @ApiProperty({ enum: QuestionScopeEnum, description: '전달 대상' })
  scope: QuestionScopeEnum;
  @ApiProperty({ description: '질문자가 고른 범위 (1/2, 동네 질문은 0)' })
  degree: number;
  @ApiProperty({
    nullable: true,
    description: '동네 질문 위치 (시도 시군구 동)',
    example: '서울 강동구 암사동',
  })
  locationName: string | null;
  @ApiProperty({ nullable: true, description: '동네 질문 반경 (km)' })
  radiusKm: number | null;
  @ApiProperty({
    nullable: true,
    description: '질문자가 나에게 몇 촌인지 (받은 질문, 동네 질문은 0)',
  })
  myDegree: number | null;
  @ApiProperty() isAnsweredByMe: boolean;
  @ApiProperty() newAnswerCount: number;
}

export class AnswerResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() content: string;
  @ApiProperty({ type: [String], description: '첨부 사진 URL (최대 3장)' })
  imageUrls: string[];
  @ApiProperty({ description: '질문자 기준 답변자 촌수 (동네 사용자는 0)' })
  degree: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() helpfulCount: number;
  @ApiProperty() isHelpfulByMe: boolean;
  @ApiProperty() isNew: boolean;
  @ApiProperty() isMine: boolean;
}

export class QuestionDetailResponseDto extends QuestionListItemResponseDto {
  @ApiProperty() isMine: boolean;
  @ApiProperty() canAnswer: boolean;
  @ApiProperty({ type: AnswerResponseDto, nullable: true })
  myAnswer: AnswerResponseDto | null;
  @ApiProperty({ nullable: true }) firstDegreeCount: number | null;
  @ApiProperty({ nullable: true }) secondDegreeCount: number | null;
  @ApiProperty({
    nullable: true,
    description: '전달된 동네 사용자 수 (내 질문)',
  })
  localCount: number | null;
}

export class CreateQuestionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() firstDegreeCount: number;
  @ApiProperty() secondDegreeCount: number;
  @ApiProperty({ description: '전달된 동네 사용자 수' }) localCount: number;
  @ApiProperty({ nullable: true }) locationName: string | null;
  @ApiProperty() expiresAt: Date;
}
