import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { DiscountResponseDto } from '../../../discount/dto/res/discount-response.dto';
export declare class TemplateResponseDto extends BaseResponseDto {
    id: number;
    priority: number;
    title: string;
    diff: string;
    latitude: number;
    longitude: number;
    distance: number;
    active: boolean;
    discounts: DiscountResponseDto[];
}
