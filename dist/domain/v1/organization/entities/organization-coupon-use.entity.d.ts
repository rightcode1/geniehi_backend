import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { AdSendHistory } from '../../notification-token/entities/ad-send-history.entity';
export declare class OrganizationCouponUse extends CustomBaseEntity {
    organizationCouponId: number;
    userId: number;
    adSendHistoryId?: number;
    user: User;
    adSendHistory?: AdSendHistory;
}
