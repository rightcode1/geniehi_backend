import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Discount } from './discount.entity';
export declare class DiscountStat extends CustomBaseEntity {
    discountId: number;
    discount: Discount;
    date: string;
    impressionCount: number;
    clickCount: number;
}
