import { Banner } from '../../entities/banner.entity';
export declare class CreateBannerRequestDto {
    readonly name: string;
    readonly diff: string;
    readonly url?: string;
    readonly active: boolean;
    readonly startAt?: string;
    readonly endAt?: string;
    toEntity(): Banner;
}
