import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Company } from '../../company/entities/company.entity';
export declare class Coupon extends CustomBaseEntity {
    companyId: number;
    company: Company;
    name: string;
    type: string;
    distanceKm?: number | null;
    isNationwide: boolean;
    startAt: Date;
    endAt: Date;
    usedAt?: Date | null;
    userId?: number | null;
    price?: number | null;
    productId?: string | null;
    purchaseId?: string | null;
    platform?: string | null;
    environment?: string | null;
    refundedAt?: Date | null;
    refundReason?: string | null;
}
