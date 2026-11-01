"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
const subscription_entity_1 = require("./entities/subscription.entity");
const subscription_payment_entity_1 = require("./entities/subscription-payment.entity");
const subscription_controller_1 = require("./subscription.controller");
const subscription_service_1 = require("./subscription.service");
const apple_store_client_1 = require("./store/apple-store.client");
const google_play_client_1 = require("./store/google-play.client");
let SubscriptionModule = class SubscriptionModule {
};
exports.SubscriptionModule = SubscriptionModule;
exports.SubscriptionModule = SubscriptionModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([subscription_entity_1.Subscription, subscription_payment_entity_1.SubscriptionPayment, coupon_entity_1.Coupon]),
        ],
        controllers: [subscription_controller_1.SubscriptionController],
        providers: [subscription_service_1.SubscriptionService, apple_store_client_1.AppleStoreClient, google_play_client_1.GooglePlayClient],
        exports: [subscription_service_1.SubscriptionService, apple_store_client_1.AppleStoreClient, google_play_client_1.GooglePlayClient],
    })
], SubscriptionModule);
//# sourceMappingURL=subscription.module.js.map