import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
export declare class NotificationLog extends CustomBaseEntity {
    message: string;
    targetCount: number;
    successCount: number;
}
