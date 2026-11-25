import { Repository } from 'typeorm';
import { NotificationInbox, NotificationInboxCategory } from './entities/notification-inbox.entity';
import { NotificationToken } from '../notification-token/entities/notification-token.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { NotificationInboxResponseDto, NotificationInboxUnreadCountResponseDto } from './dto/res/notification-inbox-response.dto';
export declare class NotificationInboxService {
    private readonly inboxRepository;
    private readonly tokenRepository;
    private readonly logger;
    constructor(inboxRepository: Repository<NotificationInbox>, tokenRepository: Repository<NotificationToken>);
    recordForTokens(tokens: string[], params: {
        category: NotificationInboxCategory;
        title?: string;
        body: string;
        data?: Record<string, string> | null;
    }): Promise<void>;
    migrateToken(previousToken: string | undefined, token: string): Promise<void>;
    findAll(token: string): Promise<ResponseDto<NotificationInboxResponseDto[]>>;
    unreadCount(token: string): Promise<ResponseDto<NotificationInboxUnreadCountResponseDto>>;
    readAll(token: string): Promise<ResponseDto<unknown>>;
    remove(token: string, id: number): Promise<ResponseDto<unknown>>;
    clear(token: string): Promise<ResponseDto<unknown>>;
    purgeExpired(): Promise<void>;
}
