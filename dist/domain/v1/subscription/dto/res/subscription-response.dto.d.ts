import { SubscriptionPlatformEnum } from '../../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../../enum/subscription-status.enum';
export declare class SubscriptionResponseDto {
    isActive: boolean;
    status?: SubscriptionStatusEnum;
    platform?: SubscriptionPlatformEnum;
    productId?: string;
    expiresAt?: Date;
    autoRenewing?: boolean;
    startedAt?: Date;
}
