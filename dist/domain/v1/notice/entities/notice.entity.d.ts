import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { UpdateNoticeRequestDto } from '../dto/req/update-notice-request.dto';
export declare class Notice extends CustomBaseEntity {
    constructor(props: {
        title: string;
        content: string;
    });
    title: string;
    content: string;
    update(requestDto: UpdateNoticeRequestDto): Promise<void>;
}
