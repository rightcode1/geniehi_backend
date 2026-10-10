import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Company } from '../../company/entities/company.entity';
export declare enum AdPaymentTypeEnum {
    ORGANIZATION = "ORGANIZATION",
    POINT = "POINT",
    COUPON = "COUPON",
    ORGANIZATION_COUPON = "ORGANIZATION_COUPON"
}
export declare class AdSendHistory extends CustomBaseEntity {
    userId: number;
    companyId: number;
    discountId: number;
    discountName: string;
    adType: string;
    targetLabel: string;
    targetCount: number;
    successCount: number;
    paymentType: AdPaymentTypeEnum;
    organizationId?: number;
    organizationCouponId?: number;
    user: User;
    company: Company;
}
