import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryAreaRequestDto extends PageRequestDto {
    readonly search?: string;
    readonly si?: string;
    readonly gu?: string;
    readonly dong?: string;
}
