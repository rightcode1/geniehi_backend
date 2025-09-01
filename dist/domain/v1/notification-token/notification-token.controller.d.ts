import { NotificationTokenService } from './notification-token.service';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
export declare class NotificationTokenController {
    private readonly notificationTokenService;
    constructor(notificationTokenService: NotificationTokenService);
    create(request: CustomRequest, requestDto: CreateNotificationTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto>>;
    findAll(request: CustomRequest): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto[]>>;
    remove(token: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto>>;
}
