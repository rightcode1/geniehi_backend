import { RoleEnum } from '../../../../../shared/enum/role.enum';
export declare class SignUpAuthResponseDto {
    id: number;
    username: string;
    role: RoleEnum;
    tel: string;
    name: string;
    birth: string;
    isActive: boolean;
}
