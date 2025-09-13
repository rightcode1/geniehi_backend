import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
export declare class CompanyResponseDto extends BaseResponseDto {
    id: number;
    userId: number;
    category: string;
    name: string;
    description: string;
    address: string;
    addressDetail: string;
    latitude: number;
    longitude: number;
    tel: string;
}
