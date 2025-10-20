import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
export declare class InterestResponseDto extends BaseResponseDto {
    id: number;
    token: number;
    category: string;
    region: string;
    isChoice: boolean;
}
