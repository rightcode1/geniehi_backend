import { CouponType } from './create-coupon-request.dto';
export declare class CreateBulkCouponRequestDto {
    companyIds: number[];
    name: string;
    type: CouponType;
    startAt: string;
    endAt: string;
}
