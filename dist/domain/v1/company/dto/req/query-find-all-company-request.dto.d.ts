import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllCompanyRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly category?: string;
    readonly search?: string;
}
