import { NotificationTokenService } from './notification-token.service';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { UpdateNotificationSettingsRequestDto } from './dto/req/update-notification-settings-request.dto';
import { UpdateNotificationRegionSettingsRequestDto } from './dto/req/update-notification-region-settings-request.dto';
import { NotificationSettingsResponseDto } from './dto/res/notification-settings-response.dto';
import { SendPushRequestDto } from './dto/req/send-push-request.dto';
import { SendPushResponseDto } from './dto/res/send-push-response.dto';
import { RegionAdRequestDto } from './dto/req/region-ad-request.dto';
import { RegionAdPreviewResponseDto } from './dto/res/region-ad-preview-response.dto';
import { UpdateNotificationTokenLocationRequestDto } from './dto/req/update-notification-token-location-request.dto';
export declare class NotificationTokenController {
    private readonly notificationTokenService;
    constructor(notificationTokenService: NotificationTokenService);
    create(request: CustomRequest, requestDto: CreateNotificationTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto>>;
    findAll(request: CustomRequest): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto[]>>;
    remove(token: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto>>;
    getSettings(token: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationSettingsResponseDto>>;
    updateSettings(requestDto: UpdateNotificationSettingsRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationSettingsResponseDto>>;
    updateRegionSettings(requestDto: UpdateNotificationRegionSettingsRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationSettingsResponseDto>>;
    updateLocation(requestDto: UpdateNotificationTokenLocationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationTokenResponseDto>>;
    sendServicePush(requestDto: SendPushRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<SendPushResponseDto>>;
    sendServicePushAll(requestDto: SendPushRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<SendPushResponseDto>>;
    previewRegionAd(requestDto: RegionAdRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<RegionAdPreviewResponseDto>>;
    sendRegionAd(request: CustomRequest, requestDto: RegionAdRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<SendPushResponseDto>>;
}
