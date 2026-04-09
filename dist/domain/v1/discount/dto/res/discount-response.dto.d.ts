import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';
export declare class DiscountResponseDto extends BaseResponseDto {
    id: number;
    company?: CompanyResponseDto;
    category1: string[];
    category2: string[];
    name: string;
    description: string;
    price: number;
    discountPrice: number;
    url: string;
    adStartedAt?: Date | null;
    images: CommonImageResponseDto[];
    isBookmarked?: boolean;
    bookmarkCount?: number;
}
