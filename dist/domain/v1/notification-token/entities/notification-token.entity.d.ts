import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
export declare class NotificationToken extends CustomBaseEntity {
    constructor(props: {
        userId?: number;
        token: string;
        lastLatitude?: number | null;
        lastLongitude?: number | null;
        lastLocationUpdatedAt?: Date | null;
    });
    userId: number | null;
    token: string;
    allEnabled: boolean;
    serviceEnabled: boolean;
    lastLatitude: number | null;
    lastLongitude: number | null;
    lastLocationUpdatedAt: Date | null;
    user: User;
    updateUserId(userId: number): Promise<void>;
    updateLastLocation(latitude: number, longitude: number): Promise<void>;
}
