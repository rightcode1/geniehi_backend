import { Coupon } from '../../entities/coupon.entity';
export declare const COUPON_TYPES: readonly ["1km", "2km", "3km", "4km", "5km", "6km", "7km", "8km", "9km", "10km", "30km", "50km", "100km", "전국"];
export type CouponType = (typeof COUPON_TYPES)[number];
export declare class CreateCouponRequestDto {
    companyId: number;
    name: string;
    type: CouponType;
    startAt: string;
    endAt: string;
    toEntity(): Coupon;
}
