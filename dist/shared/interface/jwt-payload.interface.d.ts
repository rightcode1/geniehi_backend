import { RoleEnum } from '../enum/role.enum';
export interface CustomJwtPayload {
    sub: number;
    username: string;
    role: RoleEnum;
    tel: string;
    iat?: number;
    exp?: number;
}
