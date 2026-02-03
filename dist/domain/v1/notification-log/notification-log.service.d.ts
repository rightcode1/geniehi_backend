import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { NotificationLog } from './entities/notification-log.entity';
import { QueryNotificationLogRequestDto } from './dto/req/query-notification-log-request.dto';
import { NotificationLogResponseDto } from './dto/res/notification-log-response.dto';
export declare class NotificationLogService {
    private readonly notificationLogRepository;
    constructor(notificationLogRepository: Repository<NotificationLog>);
    findAll(queries: QueryNotificationLogRequestDto): Promise<ResponseDto<NotificationLogResponseDto[]>>;
}
