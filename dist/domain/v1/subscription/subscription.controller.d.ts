import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { SubscriptionService } from './subscription.service';
import { VerifySubscriptionRequestDto } from './dto/req/verify-subscription-request.dto';
import { SubscriptionResponseDto } from './dto/res/subscription-response.dto';
import { AppleNotificationRequestDto } from './dto/req/apple-notification-request.dto';
import { GoogleNotificationRequestDto } from './dto/req/google-notification-request.dto';
export declare class SubscriptionController {
    private readonly subscriptionService;
    constructor(subscriptionService: SubscriptionService);
    findMine(request: CustomRequest): Promise<ResponseDto<SubscriptionResponseDto>>;
    verify(request: CustomRequest, requestDto: VerifySubscriptionRequestDto): Promise<ResponseDto<SubscriptionResponseDto>>;
    appleNotification(requestDto: AppleNotificationRequestDto): Promise<ResponseDto<unknown>>;
    googleNotification(requestDto: GoogleNotificationRequestDto, token?: string): Promise<ResponseDto<unknown>>;
}
