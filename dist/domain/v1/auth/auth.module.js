"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_controller_1 = require("./auth.controller");
const sns_verify_service_1 = require("./sns-verify.service");
const apple_auth_service_1 = require("./apple-auth.service");
const user_module_1 = require("../user/user.module");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("../user/entities/user.entity");
const auth_cert_code_entity_1 = require("./entities/auth-cert-code.entity");
const notification_token_entity_1 = require("../notification-token/entities/notification-token.entity");
const map_module_1 = require("../map/map.module");
const organization_module_1 = require("../organization/organization.module");
const subscription_module_1 = require("../subscription/subscription.module");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, notification_token_entity_1.NotificationToken, auth_cert_code_entity_1.AuthCertCode]),
            user_module_1.UserModule,
            map_module_1.MapModule,
            organization_module_1.OrganizationModule,
            subscription_module_1.SubscriptionModule,
            jwt_1.JwtModule.registerAsync({
                inject: [config_1.ConfigService],
                global: true,
                useFactory: (config) => {
                    return {
                        secret: config.get('JWT_SECRET'),
                        signOptions: { expiresIn: '10y' },
                    };
                },
            }),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [auth_service_1.AuthService, sns_verify_service_1.SnsVerifyService, apple_auth_service_1.AppleAuthService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map