import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Discount } from '../../discount/entities/discount.entity';
export declare class Template extends CustomBaseEntity {
    priority: number;
    title: string;
    diff: string;
    latitude: number;
    longitude: number;
    distance: number;
    discounts: Discount[];
    active: boolean;
}
