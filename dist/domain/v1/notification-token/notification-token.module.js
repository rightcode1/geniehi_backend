"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationTokenModule = void 0;
const common_1 = require("@nestjs/common");
const notification_token_service_1 = require("./notification-token.service");
const notification_token_controller_1 = require("./notification-token.controller");
const typeorm_1 = require("@nestjs/typeorm");
const notification_token_entity_1 = require("./entities/notification-token.entity");
const notification_token_region_setting_entity_1 = require("./entities/notification-token-region-setting.entity");
const interest_entity_1 = require("../interest/entities/interest.entity");
const firebase_admin_service_1 = require("../../../shared/lib/firebase-admin/firebase-admin.service");
const notification_log_entity_1 = require("../notification-log/entities/notification-log.entity");
const discount_entity_1 = require("../discount/entities/discount.entity");
const area_entity_1 = require("../area/entities/area.entity");
const point_entity_1 = require("../point/entities/point.entity");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
const user_entity_1 = require("../user/entities/user.entity");
const ad_send_history_entity_1 = require("./entities/ad-send-history.entity");
const subscription_module_1 = require("../subscription/subscription.module");
const organization_module_1 = require("../organization/organization.module");
const notification_inbox_module_1 = require("../notification-inbox/notification-inbox.module");
let NotificationTokenModule = class NotificationTokenModule {
};
exports.NotificationTokenModule = NotificationTokenModule;
exports.NotificationTokenModule = NotificationTokenModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                notification_token_entity_1.NotificationToken,
                notification_token_region_setting_entity_1.NotificationTokenRegionSetting,
                interest_entity_1.Interest,
                notification_log_entity_1.NotificationLog,
                discount_entity_1.Discount,
                area_entity_1.Area,
                point_entity_1.Point,
                coupon_entity_1.Coupon,
                user_entity_1.User,
                ad_send_history_entity_1.AdSendHistory,
            ]),
            subscription_module_1.SubscriptionModule,
            organization_module_1.OrganizationModule,
            notification_inbox_module_1.NotificationInboxModule,
        ],
        controllers: [notification_token_controller_1.NotificationTokenController],
        providers: [notification_token_service_1.NotificationTokenService, firebase_admin_service_1.FirebaseAdminService],
        exports: [notification_token_service_1.NotificationTokenService],
    })
], NotificationTokenModule);
//# sourceMappingURL=notification-token.module.js.map