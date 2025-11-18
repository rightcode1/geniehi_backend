import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
export declare class Inquiry extends CustomBaseEntity {
    token: string;
    title: string;
    content: string;
    replyTitle: string;
    replyContent: string;
    replyDate: string;
}
