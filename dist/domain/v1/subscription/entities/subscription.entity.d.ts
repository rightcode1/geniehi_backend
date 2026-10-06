import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../enum/subscription-status.enum';
export declare class Subscription extends CustomBaseEntity {
    userId: number;
    platform: SubscriptionPlatformEnum;
    productId: string;
    storeKey: string;
    latestTransactionId?: string;
    status: SubscriptionStatusEnum;
    expiresAt?: Date;
    autoRenewing: boolean;
    environment?: string;
    user: User;
}
