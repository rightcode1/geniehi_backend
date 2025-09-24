import { Discount } from '../../entities/discount.entity';
export declare class CreateDiscountRequestDto {
    readonly name: string;
    readonly diff: string;
    readonly url?: string;
    readonly active: boolean;
    toEntity(): Discount;
}
