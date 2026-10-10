import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Organization } from './organization.entity';
export declare class OrganizationCoupon extends CustomBaseEntity {
    organizationId: number;
    organization: Organization;
    name: string;
    type: string;
    distanceKm?: number | null;
    isNationwide: boolean;
    perUserLimit: number;
    startAt: Date;
    endAt: Date;
}
