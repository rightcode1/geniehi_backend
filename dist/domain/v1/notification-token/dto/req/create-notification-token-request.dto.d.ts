import { NotificationToken } from '../../entities/notification-token.entity';
export declare class CreateNotificationTokenRequestDto {
    token: string;
    previousToken?: string;
    toEntity(userId?: number): NotificationToken;
}
