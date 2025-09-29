import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { RoleEnum } from '../enum/role.enum';
import { CustomJwtPayload } from '../interface/jwt-payload.interface';
import { CustomRequest } from '../interface/custom-request.interface';

/* 공개 API 데코레이터 */
export const IS_PUBLIC_KEY = 'isPublic';
export const AuthPublic = () => SetMetadata(IS_PUBLIC_KEY, true);

/* 권한 API 데코레이터 */
export const ROLES_KEY = 'roles';
export const AuthRoles = (...roles: RoleEnum[]) =>
  SetMetadata(ROLES_KEY, roles);

export const AuthUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CustomJwtPayload | undefined => {
    const req = ctx.switchToHttp().getRequest<CustomRequest>();
    return req.user; // undefined(비로그인)일 수 있음
  },
);
