import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Company } from '../../company/entities/company.entity';
import { BannerImage } from './banner-image.entity';
export declare class Banner extends CustomBaseEntity {
    companyId: number;
    company: Company;
    name: string;
    diff: string;
    url?: string | null;
    active: boolean;
    images: BannerImage[];
    thumbnail?: BannerImage | null;
}
