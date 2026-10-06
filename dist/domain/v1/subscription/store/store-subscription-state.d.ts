import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../enum/subscription-status.enum';
export interface StoreSubscriptionState {
    platform: SubscriptionPlatformEnum;
    storeKey: string;
    productId: string;
    latestTransactionId?: string;
    status: SubscriptionStatusEnum;
    expiresAt?: Date;
    autoRenewing: boolean;
    environment?: string;
    accountId?: string;
    linkedStoreKey?: string;
}
