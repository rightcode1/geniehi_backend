import { RoleEnum } from '../enum/role.enum';

export interface CustomJwtPayload {
  sub: number;
  role: RoleEnum;
  iat?: number;
  exp?: number;
}
