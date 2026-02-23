import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
export declare class AreaResponseDto extends BaseResponseDto {
    id: number;
    si: string;
    gu: string;
    dong?: string;
    address: string;
    latitude: number;
    longitude: number;
}
