/** 받은 질문 목록 필터 */
export enum ReceivedQuestionStatusEnum {
  ALL = 'ALL',
  UNANSWERED = 'UNANSWERED',
  ANSWERED = 'ANSWERED',
  EXPIRED = 'EXPIRED',
}

/** 내 질문 목록 필터 */
export enum MyQuestionStatusEnum {
  ALL = 'ALL',
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
}

/** 답변 정렬 */
export enum AnswerSortEnum {
  LATEST = 'LATEST',
  HELPFUL = 'HELPFUL',
}

/** 질문 답변 기간 (시간) */
export const QUESTION_ANSWER_HOURS = 24;
