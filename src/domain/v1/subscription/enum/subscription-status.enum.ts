/**
 * 구독 상태 (애플/구글 상태를 공통으로 정규화한 값)
 */
export enum SubscriptionStatusEnum {
  /** 결제 대기 (구글 보류 결제 등) - 혜택 미제공 */
  PENDING = 'PENDING',
  /** 구독 중 (자동 갱신 ON) */
  ACTIVE = 'ACTIVE',
  /** 해지 예약 (자동 갱신 OFF, 만료일까지 이용 가능) */
  CANCELED = 'CANCELED',
  /** 결제 실패 유예 기간 - 혜택 유지 */
  GRACE = 'GRACE',
  /** 결제 실패 보류(계정 보류/재시도) - 혜택 중지 */
  ON_HOLD = 'ON_HOLD',
  /** 만료 */
  EXPIRED = 'EXPIRED',
  /** 환불/취소됨 */
  REVOKED = 'REVOKED',
}

/** 혜택을 제공하는 상태 */
export const ENTITLED_SUBSCRIPTION_STATUSES = [
  SubscriptionStatusEnum.ACTIVE,
  SubscriptionStatusEnum.CANCELED,
  SubscriptionStatusEnum.GRACE,
];
