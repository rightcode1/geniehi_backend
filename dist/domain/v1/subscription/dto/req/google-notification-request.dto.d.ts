export declare class GoogleNotificationRequestDto {
    readonly message: {
        data?: string;
        messageId?: string;
        [key: string]: unknown;
    };
    readonly subscription?: string;
    readonly deliveryAttempt?: number;
}
