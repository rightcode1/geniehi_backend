import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { UpdateAreaRequestDto } from '../dto/req/update-area-request.dto';
export declare class Area extends CustomBaseEntity {
    constructor(props?: {
        si: string;
        gu: string;
        dong?: string;
        address: string;
        latitude: number;
        longitude: number;
    });
    si: string;
    gu: string;
    dong?: string | null;
    address: string;
    latitude: number;
    longitude: number;
    update(requestDto: UpdateAreaRequestDto): Promise<void>;
}
