export declare class NotificationInboxResponseDto {
    id: number;
    category: string;
    title: string;
    body: string;
    data: Record<string, string> | null;
    read: boolean;
    createdAt: Date;
}
export declare class NotificationInboxUnreadCountResponseDto {
    count: number;
}
