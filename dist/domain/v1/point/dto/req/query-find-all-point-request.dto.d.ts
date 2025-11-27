import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryFindAllPointRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly token?: string;
    readonly userId?: number;
    readonly search?: string;
}
