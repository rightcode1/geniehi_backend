import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllInterestRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly token?: string;
    readonly category?: string;
    readonly region?: string;
    readonly search?: string;
}
