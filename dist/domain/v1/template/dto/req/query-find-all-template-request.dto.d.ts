import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllTemplateRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly search?: string;
    readonly region?: string;
    readonly latitude?: number;
    readonly longitude?: number;
}
