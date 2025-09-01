import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { NotificationToken } from './entities/notification-token.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
export declare class NotificationTokenService {
    private readonly notificationTokenRepository;
    constructor(notificationTokenRepository: Repository<NotificationToken>);
    create(requestDto: CreateNotificationTokenRequestDto, user?: CustomJwtPayload): Promise<ResponseDto<NotificationTokenResponseDto>>;
    findAll(user: CustomJwtPayload): Promise<ResponseDto<NotificationTokenResponseDto[]>>;
    remove(token: string): Promise<ResponseDto<NotificationTokenResponseDto>>;
}
