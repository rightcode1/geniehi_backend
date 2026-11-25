import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
export type NotificationInboxCategory = 'admin' | 'discount' | 'inquiry';
export declare class NotificationInbox extends CustomBaseEntity {
    token: string;
    userId: number | null;
    category: NotificationInboxCategory;
    title: string;
    body: string;
    data: Record<string, string> | null;
    readAt: Date | null;
}
