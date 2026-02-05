import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';
export declare class BannerResponseDto extends BaseResponseDto {
    id: number;
    name: string;
    diff: string;
    url?: string;
    active: boolean;
    startAt?: Date | null;
    endAt?: Date | null;
    impressionCount: number;
    clickCount: number;
    images: CommonImageResponseDto[];
    thumbnail?: CommonImageResponseDto;
}
