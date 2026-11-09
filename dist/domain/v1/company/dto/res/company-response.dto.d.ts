import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';
export declare class CompanyResponseDto extends BaseResponseDto {
    id: number;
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
    discountCount?: number;
    couponCount?: number;
    impressionCount?: number;
    clickCount?: number;
    images: CommonImageResponseDto[];
}
