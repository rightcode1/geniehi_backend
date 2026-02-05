import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryNotificationLogRequestDto extends PageRequestDto {
    readonly startDate?: string;
    readonly endDate?: string;
    readonly search?: string;
}
