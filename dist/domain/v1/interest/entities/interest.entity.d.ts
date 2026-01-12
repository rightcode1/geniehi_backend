import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
export declare class Interest extends CustomBaseEntity {
    userId: number;
    user: User;
    token: string;
    category: string;
    region: string;
    isChoice: boolean;
}
