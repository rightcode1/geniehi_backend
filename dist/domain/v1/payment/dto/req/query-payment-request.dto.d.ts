import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';
export declare class QueryPaymentRequestDto extends PageRequestDto {
    status?: 'paid' | 'refunded';
    platform?: SubscriptionPlatformEnum;
    search?: string;
    startDate?: string;
    endDate?: string;
}
