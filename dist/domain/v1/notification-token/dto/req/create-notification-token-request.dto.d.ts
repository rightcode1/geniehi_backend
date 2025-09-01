import { NotificationToken } from '../../entities/notification-token.entity';
export declare class CreateNotificationTokenRequestDto {
    token: string;
    toEntity(userId?: number): NotificationToken;
}
