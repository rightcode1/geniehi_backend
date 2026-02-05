import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
export declare class Interest extends CustomBaseEntity {
    userId: number | null;
    user: User | null;
    token: string;
    category: string;
    region: string;
    isChoice: boolean;
}
