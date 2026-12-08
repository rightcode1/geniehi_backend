/** 질문 전달 대상 */
export enum QuestionScopeEnum {
  /** 지인망 (1촌 / 2촌) */
  NETWORK = 'NETWORK',
  /** 동네: 지인이 아니어도 질문 위치 반경 안의 지니 사용자 */
  LOCAL = 'LOCAL',
}

/** 동네 질문 반경 선택지 (km) */
export const LOCAL_RADIUS_OPTIONS = [1, 3, 5] as const;
export const LOCAL_DEFAULT_RADIUS_KM = 3;

/** 동네 질문을 받은 사람·답변자의 촌수 값 (지인 아님) */
export const LOCAL_DEGREE = 0;
