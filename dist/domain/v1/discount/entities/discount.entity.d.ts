import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Company } from '../../company/entities/company.entity';
import { DiscountImage } from './discount-image.entity';
export declare class Discount extends CustomBaseEntity {
    companyId: number;
    category1: string[];
    category2: string[];
    name: string;
    description: string;
    price: number;
    discountPrice: number;
    url: string;
    company: Company;
    images: DiscountImage[];
}
