import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
export declare class NotificationToken extends CustomBaseEntity {
    constructor(props: {
        userId?: number;
        token: string;
    });
    userId: number | null;
    token: string;
    allEnabled: boolean;
    serviceEnabled: boolean;
    user: User;
    updateUserId(userId: number): Promise<void>;
}
