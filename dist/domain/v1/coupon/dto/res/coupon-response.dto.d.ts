import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
export declare class CouponResponseDto extends BaseResponseDto {
    id: number;
    companyId: number;
    company?: CompanyResponseDto;
    name: string;
    type: string;
    distanceKm?: number | null;
    isNationwide: boolean;
    startAt: Date;
    endAt: Date;
    usedAt?: Date | null;
    status: '사용전' | '사용완료' | '기간 만료';
}
