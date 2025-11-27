import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
export declare class PointResponseDto extends BaseResponseDto {
    userId: number;
    title: string;
    heartCount: number;
    price: number;
    status: string;
}
