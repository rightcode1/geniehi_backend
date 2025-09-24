import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';
export declare class BannerResponseDto extends BaseResponseDto {
    id: number;
    name: string;
    diff: string;
    url?: string;
    active: boolean;
    images: CommonImageResponseDto[];
    thumbnail?: CommonImageResponseDto;
}
