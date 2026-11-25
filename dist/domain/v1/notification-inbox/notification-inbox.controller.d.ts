import { NotificationInboxService } from './notification-inbox.service';
import { NotificationInboxTokenRequestDto } from './dto/req/notification-inbox-token-request.dto';
import { NotificationInboxResponseDto, NotificationInboxUnreadCountResponseDto } from './dto/res/notification-inbox-response.dto';
export declare class NotificationInboxController {
    private readonly inboxService;
    constructor(inboxService: NotificationInboxService);
    findAll(query: NotificationInboxTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationInboxResponseDto[]>>;
    unreadCount(query: NotificationInboxTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationInboxUnreadCountResponseDto>>;
    readAll(query: NotificationInboxTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<unknown>>;
    clear(query: NotificationInboxTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<unknown>>;
    remove(id: number, query: NotificationInboxTokenRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<unknown>>;
}
