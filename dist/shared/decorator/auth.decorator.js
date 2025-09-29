"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthUser = exports.AuthRoles = exports.ROLES_KEY = exports.AuthPublic = exports.IS_PUBLIC_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.IS_PUBLIC_KEY = 'isPublic';
const AuthPublic = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.AuthPublic = AuthPublic;
exports.ROLES_KEY = 'roles';
const AuthRoles = (...roles) => (0, common_1.SetMetadata)(exports.ROLES_KEY, roles);
exports.AuthRoles = AuthRoles;
exports.AuthUser = (0, common_1.createParamDecorator)((_data, ctx) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
});
//# sourceMappingURL=auth.decorator.js.map