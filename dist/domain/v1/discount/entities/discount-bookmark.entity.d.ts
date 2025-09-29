import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Discount } from './discount.entity';
export declare class DiscountBookmark extends CustomBaseEntity {
    userId: number;
    discountId: number;
    user: User;
    discount: Discount;
}
