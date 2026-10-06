import { SubscriptionPlatformEnum } from '../../enum/subscription-platform.enum';
export declare class VerifySubscriptionRequestDto {
    readonly platform: SubscriptionPlatformEnum;
    readonly transactionId?: string;
    readonly purchaseToken?: string;
}
