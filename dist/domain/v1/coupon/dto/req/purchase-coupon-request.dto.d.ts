import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';
export declare const COUPON_PRODUCTS: {
    readonly alarm_10: {
        readonly distanceKm: 1;
        readonly price: 3000;
    };
    readonly alarm_20: {
        readonly distanceKm: 2;
        readonly price: 6000;
    };
    readonly alarm_30: {
        readonly distanceKm: 3;
        readonly price: 9000;
    };
    readonly alarm_40: {
        readonly distanceKm: 4;
        readonly price: 12000;
    };
    readonly alarm_50: {
        readonly distanceKm: 5;
        readonly price: 15000;
    };
    readonly alarm_60: {
        readonly distanceKm: 6;
        readonly price: 18000;
    };
};
export type CouponProductId = keyof typeof COUPON_PRODUCTS;
export declare function isCouponProductId(id: string): id is CouponProductId;
export declare const PURCHASED_COUPON_VALID_MONTHS = 12;
export declare class PurchaseCouponRequestDto {
    platform: SubscriptionPlatformEnum;
    transactionId?: string;
    purchaseToken?: string;
    productId?: CouponProductId;
    companyId?: number;
}
