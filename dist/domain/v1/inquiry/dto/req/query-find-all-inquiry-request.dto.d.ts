import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllInquiryRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly token?: string;
    readonly search?: string;
}
