"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const health_module_1 = require("./core/health/health.module");
const config_1 = require("@nestjs/config");
const env_validator_1 = require("./core/validator/env.validator");
const typeorm_1 = require("@nestjs/typeorm");
const process = __importStar(require("node:process"));
const example_module_1 = require("./domain/v1/example/example.module");
const auth_module_1 = require("./domain/v1/auth/auth.module");
const user_module_1 = require("./domain/v1/user/user.module");
const core_1 = require("@nestjs/core");
const auth_guard_1 = require("./shared/guard/auth.guard");
const role_guard_1 = require("./shared/guard/role.guard");
const throttler_1 = require("@nestjs/throttler");
const fs = __importStar(require("node:fs"));
const notice_module_1 = require("./domain/v1/notice/notice.module");
const firebase_admin_module_1 = require("./shared/lib/firebase-admin/firebase-admin.module");
const notification_token_module_1 = require("./domain/v1/notification-token/notification-token.module");
const version_module_1 = require("./domain/v1/version/version.module");
const schedule_1 = require("@nestjs/schedule");
const task_module_1 = require("./shared/scheduler/task.module");
const company_module_1 = require("./domain/v1/company/company.module");
const discount_module_1 = require("./domain/v1/discount/discount.module");
const banner_module_1 = require("./domain/v1/banner/banner.module");
const terms_module_1 = require("./domain/v1/terms/terms.module");
const template_module_1 = require("./domain/v1/template/template.module");
const interest_module_1 = require("./domain/v1/interest/interest.module");
const inquiry_module_1 = require("./domain/v1/inquiry/inquiry.module");
const point_module_1 = require("./domain/v1/point/point.module");
const subscription_module_1 = require("./domain/v1/subscription/subscription.module");
const organization_module_1 = require("./domain/v1/organization/organization.module");
const area_module_1 = require("./domain/v1/area/area.module");
const notification_log_module_1 = require("./domain/v1/notification-log/notification-log.module");
const notification_inbox_module_1 = require("./domain/v1/notification-inbox/notification-inbox.module");
const map_module_1 = require("./domain/v1/map/map.module");
const coupon_module_1 = require("./domain/v1/coupon/coupon.module");
const payment_module_1 = require("./domain/v1/payment/payment.module");
const nodeEnv = process.env.NODE_ENV ?? 'local';
process.env.NODE_ENV = nodeEnv;
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            health_module_1.HealthModule,
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: `./src/.env.${nodeEnv}`,
                validate: env_validator_1.validate,
            }),
            typeorm_1.TypeOrmModule.forRoot({
                timezone: 'Asia/Seoul',
                type: process.env.DATABASE_TYPE,
                host: process.env.DATABASE_HOST,
                port: Number(process.env.DATABASE_PORT),
                username: process.env.DATABASE_USER,
                password: process.env.DATABASE_PASSWORD,
                database: process.env.DATABASE_NAME,
                autoLoadEntities: true,
                logging: nodeEnv !== 'prod',
                ssl: ['prod', 'dev'].includes(nodeEnv)
                    ? {
                        ca: fs.readFileSync('./src/global-bundle.pem'),
                    }
                    : undefined,
                extra: ['prod', 'dev'].includes(nodeEnv)
                    ? {
                        ssl: { rejectUnauthorized: false },
                    }
                    : undefined,
                synchronize: true,
            }),
            throttler_1.ThrottlerModule.forRoot({
                throttlers: [
                    {
                        name: 'default',
                        ttl: 10000,
                        limit: 50,
                    },
                ],
            }),
            schedule_1.ScheduleModule.forRoot({}),
            task_module_1.TaskModule,
            firebase_admin_module_1.FirebaseAdminModule,
            example_module_1.ExampleModule,
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            notice_module_1.NoticeModule,
            notification_token_module_1.NotificationTokenModule,
            version_module_1.VersionModule,
            company_module_1.CompanyModule,
            discount_module_1.DiscountModule,
            banner_module_1.BannerModule,
            terms_module_1.TermsModule,
            template_module_1.TemplateModule,
            interest_module_1.InterestModule,
            inquiry_module_1.InquiryModule,
            notification_log_module_1.NotificationLogModule,
            notification_inbox_module_1.NotificationInboxModule,
            point_module_1.PointModule,
            subscription_module_1.SubscriptionModule,
            organization_module_1.OrganizationModule,
            area_module_1.AreaModule,
            map_module_1.MapModule,
            coupon_module_1.CouponModule,
            payment_module_1.PaymentModule,
        ],
        controllers: [],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: auth_guard_1.AuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: role_guard_1.RolesGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map