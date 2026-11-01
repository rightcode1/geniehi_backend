import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
export declare class QueryCouponRequestDto extends PageRequestDto {
    companyId?: number;
    status?: 'unused' | 'used' | 'expired' | 'refunded';
    search?: string;
}
