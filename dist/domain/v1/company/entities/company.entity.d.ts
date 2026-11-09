import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Discount } from '../../discount/entities/discount.entity';
import { CompanyImage } from './company-image.entity';
export declare class Company extends CustomBaseEntity {
    userId: number;
    category: string;
    name: string;
    description: string;
    address: string;
    addressDetail: string;
    ownerName: string;
    latitude: number;
    longitude: number;
    tel: string;
    active: boolean;
    actionButtonType?: string;
    actionButtonUrl?: string;
    user: User;
    discounts: Discount[];
    images: CompanyImage[];
}
