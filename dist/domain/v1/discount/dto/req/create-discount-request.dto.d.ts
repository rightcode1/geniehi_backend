import { Discount } from '../../entities/discount.entity';
export declare class CreateDiscountRequestDto {
    readonly companyId: number;
    readonly category1: string[];
    readonly category2: string[];
    readonly name: string;
    readonly description: string;
    readonly price: number;
    readonly discountPrice: number;
    readonly url: string;
    toEntity(): Discount;
}
