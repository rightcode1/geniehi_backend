import { CustomBaseFileEntity } from '../../../../shared/entity/custom-base-file.entity';
import { Discount } from './discount.entity';
export declare class DiscountImage extends CustomBaseFileEntity {
    discountId: number;
    discount: Discount;
}
