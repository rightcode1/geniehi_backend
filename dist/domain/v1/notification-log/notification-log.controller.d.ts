import { NotificationLogService } from './notification-log.service';
import { QueryNotificationLogRequestDto } from './dto/req/query-notification-log-request.dto';
import { NotificationLogResponseDto } from './dto/res/notification-log-response.dto';
export declare class NotificationLogController {
    private readonly notificationLogService;
    constructor(notificationLogService: NotificationLogService);
    findAll(queries: QueryNotificationLogRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<NotificationLogResponseDto[]>>;
}
