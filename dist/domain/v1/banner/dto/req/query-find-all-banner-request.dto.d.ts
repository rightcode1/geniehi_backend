import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllBannerRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly search?: string;
    readonly region?: string;
}
