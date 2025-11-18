import Inquiry from '../../inquiry.model';
import { InquiryImageListDto } from '../../../inquiryImage/dto/inquiryImageList.dto';
import { InquiryUserDto } from './inquiry.user.dto';
export declare class InquiryDto {
    readonly id: number;
    readonly title: string;
    readonly content: string;
    readonly replyTitle: string;
    readonly replyContent: string;
    readonly replyDate: string;
    readonly createdAt: string;
    readonly memo: string;
    readonly images: InquiryImageListDto[];
    readonly user: InquiryUserDto;
    constructor(inquiry: Inquiry);
}
