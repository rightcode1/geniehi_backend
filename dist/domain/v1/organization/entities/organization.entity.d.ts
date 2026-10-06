import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
export declare class Organization extends CustomBaseEntity {
    name: string;
    code: string;
    contractCount: number;
    users: User[];
}
