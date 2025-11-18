import { Inquiry } from '../../entities/inquiry.entity';
export declare class CreateInquiryRequestDto {
    readonly token: string;
    readonly title: string;
    readonly content: string;
    readonly replyTitle: string;
    readonly replyContent: string;
    readonly replyDate: string;
    toEntity(): Inquiry;
}
