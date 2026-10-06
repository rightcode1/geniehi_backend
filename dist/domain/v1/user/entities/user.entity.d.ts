import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { RoleEnum } from '../../../../shared/enum/role.enum';
import { NotificationToken } from '../../notification-token/entities/notification-token.entity';
import { UserAdminUpdateRequestDto } from '../dto/req/user-admin-update-request.dto';
import { SnsTypeEnum } from '../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../enum/user-gender.enum';
import { Company } from '../../company/entities/company.entity';
import { Interest } from '../../interest/entities/interest.entity';
import { Organization } from '../../organization/entities/organization.entity';
export declare class User extends CustomBaseEntity {
    constructor(props?: {
        username: string;
        password: string;
        role: RoleEnum;
        provider: SnsTypeEnum;
        tel: string;
        name: string;
        gender: UserGenderEnum;
        affiliationName?: string;
    });
    username: string;
    password: string;
    role: RoleEnum;
    provider: SnsTypeEnum;
    tel: string;
    name: string;
    gender: UserGenderEnum;
    affiliationName: string | null;
    isPush: boolean;
    isActive: boolean;
    isBlacked: boolean;
    organizationId: number | null;
    organizationJoinedAt: Date | null;
    organization?: Organization | null;
    notificationTokens: NotificationToken[];
    companies: Company[];
    interests: Interest[];
    adminUpdate(requestDto: UserAdminUpdateRequestDto): Promise<void>;
}
