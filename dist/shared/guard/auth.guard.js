"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const core_1 = require("@nestjs/core");
const auth_decorator_1 = require("../decorator/auth.decorator");
let AuthGuard = class AuthGuard {
    constructor(jwtService, reflector) {
        this.jwtService = jwtService;
        this.reflector = reflector;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(auth_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        const request = context.switchToHttp().getRequest();
        const referrer = request.headers.referer;
        if (!!referrer && referrer.includes('apidoc')) {
            console.log('===> 스웨거에서 호출된 요청입니다.');
            const signedCookies = request.signedCookies;
            const swaggerToken = signedCookies['access-token'];
            if (isPublic) {
                await this.checkToken(request, swaggerToken);
                return true;
            }
            if (swaggerToken) {
                try {
                    await this.checkToken(request, swaggerToken);
                    return true;
                }
                catch {
                    throw new common_1.UnauthorizedException();
                }
            }
            else {
                console.log('===> 스웨거 요청에 실패하였습니다.');
                throw new common_1.UnauthorizedException();
            }
        }
        const token = this.extractTokenFromHeader(request);
        if (isPublic) {
            await this.checkToken(request, token);
            return true;
        }
        if (!token) {
            throw new common_1.UnauthorizedException();
        }
        try {
            await this.checkToken(request, token);
        }
        catch {
            console.log(request.originalUrl);
            throw new common_1.UnauthorizedException();
        }
        return true;
    }
    async checkToken(request, token) {
        try {
            if (!token) {
                return;
            }
            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });
            console.log('===> payload', payload);
            Object.assign(request, {
                user: payload,
            });
        }
        catch (err) {
            console.log(err);
            throw new common_1.InternalServerErrorException(err);
        }
    }
    extractTokenFromHeader(request) {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        core_1.Reflector])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map