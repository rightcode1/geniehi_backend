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
}
