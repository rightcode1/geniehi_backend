import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../enum/subscription-status.enum';

/**
 * 스토어(애플/구글)에서 조회한 구독 상태를 공통 형태로 정규화한 값
 */
export interface StoreSubscriptionState {
  platform: SubscriptionPlatformEnum;
  storeKey: string;
  productId: string;
  latestTransactionId?: string;
  status: SubscriptionStatusEnum;
  expiresAt?: Date;
  autoRenewing: boolean;
  environment?: string;
  /** 앱에서 결제 시 전달한 계정 식별자 (구글 obfuscatedExternalAccountId) */
  accountId?: string;
  /** 구글 업그레이드/재구독 시 이전 구매 토큰 */
  linkedStoreKey?: string;
}
