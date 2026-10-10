import { CouponType } from '../../../coupon/dto/req/create-coupon-request.dto';
import { OrganizationCoupon } from '../../entities/organization-coupon.entity';
export declare class CreateOrganizationCouponRequestDto {
    name: string;
    type: CouponType;
    perUserLimit: number;
    startAt: string;
    endAt: string;
    toEntity(organizationId: number): OrganizationCoupon;
}
