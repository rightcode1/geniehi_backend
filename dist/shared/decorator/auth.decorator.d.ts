import { RoleEnum } from '../enum/role.enum';
export declare const IS_PUBLIC_KEY = "isPublic";
export declare const AuthPublic: () => import("@nestjs/common").CustomDecorator<string>;
export declare const ROLES_KEY = "roles";
export declare const AuthRoles: (...roles: RoleEnum[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const AuthUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
