import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { Subscription } from './subscription.entity';
export declare class SubscriptionPayment extends CustomBaseEntity {
    subscriptionId: number;
    userId: number;
    platform: SubscriptionPlatformEnum;
    productId: string;
    transactionId: string;
    amount: number;
    paidAt: Date;
    periodEndAt?: Date | null;
    environment?: string | null;
    refundedAt?: Date | null;
    refundReason?: string | null;
    subscription: Subscription;
    user: User;
}
