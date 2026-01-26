import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { BannerImage } from './banner-image.entity';
export declare class Banner extends CustomBaseEntity {
    name: string;
    diff: string;
    url?: string | null;
    active: boolean;
    startAt?: Date | null;
    endAt?: Date | null;
    impressionCount: number;
    clickCount: number;
    images: BannerImage[];
    thumbnail?: BannerImage | null;
}
