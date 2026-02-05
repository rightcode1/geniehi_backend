import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
export declare class InquiryResponseDto extends BaseResponseDto {
    id: number;
    token: string;
    title: string;
    content: string;
    replyTitle: string;
    replyContent: string;
    replyDate: string;
}
