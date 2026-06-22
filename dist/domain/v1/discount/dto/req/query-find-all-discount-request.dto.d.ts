import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllDiscountRequestDto extends PageRequestDto {
    readonly companyId?: number;
    readonly startDate?: string;
    readonly endDate?: string;
    readonly category1?: string;
    readonly category2?: string;
    readonly search?: string;
    readonly region?: string;
}
