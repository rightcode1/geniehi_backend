import { RoleEnum } from '../../../../../shared/enum/role.enum';
export declare class InfoUserResponseDto {
    id: number;
    username: string;
    role: RoleEnum;
    tel: string;
    name: string;
    pay: number;
    isPermissionRelease: boolean;
    isPermissionReturn: boolean;
    isPermissionOutcome: boolean;
    isPermissionReport: boolean;
    isPermissionCompanyOutcome: boolean;
    memo: string | null;
    active: boolean;
    isPush: boolean;
    createdAt: Date;
}
