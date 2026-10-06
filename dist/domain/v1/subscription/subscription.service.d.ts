import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { Subscription } from './entities/subscription.entity';
import { VerifySubscriptionRequestDto } from './dto/req/verify-subscription-request.dto';
import { SubscriptionResponseDto } from './dto/res/subscription-response.dto';
import { GoogleNotificationRequestDto } from './dto/req/google-notification-request.dto';
import { AppleStoreClient } from './store/apple-store.client';
import { GooglePlayClient } from './store/google-play.client';
export declare class SubscriptionService {
    private readonly subscriptionRepository;
    private readonly appleStoreClient;
    private readonly googlePlayClient;
    private readonly logger;
    constructor(subscriptionRepository: Repository<Subscription>, appleStoreClient: AppleStoreClient, googlePlayClient: GooglePlayClient);
    private get productIds();
    verify(user: CustomJwtPayload, requestDto: VerifySubscriptionRequestDto): Promise<ResponseDto<SubscriptionResponseDto>>;
    findMine(user: CustomJwtPayload): Promise<ResponseDto<SubscriptionResponseDto>>;
    hasActiveSubscription(userId: number): Promise<boolean>;
    handleAppleNotification(signedPayload: string): Promise<ResponseDto<unknown>>;
    handleGoogleNotification(requestDto: GoogleNotificationRequestDto, token?: string): Promise<ResponseDto<unknown>>;
    private applyNotificationState;
    private refresh;
    private applyState;
    private toResponse;
}
