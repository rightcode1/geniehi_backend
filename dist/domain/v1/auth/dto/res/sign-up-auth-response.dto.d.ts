import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
export declare class SignUpAuthResponseDto {
    id: number;
    username: string;
    role: RoleEnum;
    provider: SnsTypeEnum;
    tel: string;
    name: string;
    affiliationName?: string;
    birth: string;
    isActive: boolean;
}
