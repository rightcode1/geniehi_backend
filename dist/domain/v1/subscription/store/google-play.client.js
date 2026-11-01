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
var GooglePlayClient_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GooglePlayClient = void 0;
const path = __importStar(require("path"));
const androidpublisher_1 = require("@googleapis/androidpublisher");
const common_1 = require("@nestjs/common");
const subscription_platform_enum_1 = require("../enum/subscription-platform.enum");
const subscription_status_enum_1 = require("../enum/subscription-status.enum");
let GooglePlayClient = GooglePlayClient_1 = class GooglePlayClient {
    constructor() {
        this.logger = new common_1.Logger(GooglePlayClient_1.name);
    }
    get packageName() {
        return process.env.GOOGLE_PLAY_PACKAGE_NAME ?? '';
    }
    init() {
        if (this.publisher)
            return this.publisher;
        const keyPath = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_PATH;
        if (!keyPath || !this.packageName) {
            throw new common_1.ServiceUnavailableException('구글 인앱결제 설정이 되어있지 않습니다.');
        }
        this.publisher = (0, androidpublisher_1.androidpublisher)({
            version: 'v3',
            auth: new androidpublisher_1.auth.GoogleAuth({
                keyFile: path.resolve(process.cwd(), keyPath),
                scopes: ['https://www.googleapis.com/auth/androidpublisher'],
            }),
        });
        return this.publisher;
    }
    async getSubscriptionState(purchaseToken) {
        const publisher = this.init();
        let purchase;
        try {
            const res = await publisher.purchases.subscriptionsv2.get({
                packageName: this.packageName,
                token: purchaseToken,
            });
            purchase = res.data;
        }
        catch (err) {
            this.logger.warn(`Google Play API 오류: ${String(err)}`);
            throw new common_1.BadRequestException('구글 결제 정보를 확인할 수 없습니다.');
        }
        const lineItem = [...(purchase.lineItems ?? [])].sort((a, b) => new Date(b.expiryTime ?? 0).getTime() -
            new Date(a.expiryTime ?? 0).getTime())[0];
        if (!lineItem?.productId) {
            throw new common_1.BadRequestException('구독 상품 정보가 없습니다.');
        }
        const autoRenewing = lineItem.autoRenewingPlan?.autoRenewEnabled === true;
        const status = this.toStatus(purchase.subscriptionState, autoRenewing);
        if (purchase.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING' &&
            status !== subscription_status_enum_1.SubscriptionStatusEnum.PENDING) {
            await publisher.purchases.subscriptions
                .acknowledge({
                packageName: this.packageName,
                subscriptionId: lineItem.productId,
                token: purchaseToken,
            })
                .catch((err) => this.logger.warn(`구독 확인(acknowledge) 실패: ${String(err)}`));
        }
        return {
            platform: subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID,
            storeKey: purchaseToken,
            productId: lineItem.productId,
            latestTransactionId: lineItem.latestSuccessfulOrderId ?? undefined,
            status,
            expiresAt: lineItem.expiryTime
                ? new Date(lineItem.expiryTime)
                : undefined,
            autoRenewing,
            environment: purchase.testPurchase ? 'Test' : 'Production',
            accountId: purchase.externalAccountIdentifiers?.obfuscatedExternalAccountId ??
                undefined,
            linkedStoreKey: purchase.linkedPurchaseToken ?? undefined,
        };
    }
    async getProductPurchase(productId, purchaseToken) {
        const publisher = this.init();
        let purchase;
        try {
            const res = await publisher.purchases.products.get({
                packageName: this.packageName,
                productId,
                token: purchaseToken,
            });
            purchase = res.data;
        }
        catch (err) {
            this.logger.warn(`Google Play API 오류: ${String(err)}`);
            throw new common_1.BadRequestException('구글 결제 정보를 확인할 수 없습니다.');
        }
        if (purchase.purchaseState !== 0) {
            throw new common_1.BadRequestException('결제가 완료되지 않은 구매입니다.');
        }
        return {
            productId: purchase.productId ?? productId,
            transactionKey: purchase.orderId || purchaseToken,
            environment: purchase.purchaseType === 0 ? 'Test' : 'Production',
        };
    }
    async refundOrder(orderId, revoke) {
        const publisher = this.init();
        try {
            await publisher.orders.refund({
                packageName: this.packageName,
                orderId,
                revoke,
            });
        }
        catch (err) {
            this.logger.warn(`구글 환불 실패: orderId=${orderId} ${String(err)}`);
            throw new common_1.BadRequestException(`구글 환불에 실패했습니다. Play Console 에서 직접 처리해주세요. (${orderId})`);
        }
    }
    toStatus(state, autoRenewing) {
        switch (state) {
            case 'SUBSCRIPTION_STATE_ACTIVE':
                return autoRenewing
                    ? subscription_status_enum_1.SubscriptionStatusEnum.ACTIVE
                    : subscription_status_enum_1.SubscriptionStatusEnum.CANCELED;
            case 'SUBSCRIPTION_STATE_CANCELED':
                return subscription_status_enum_1.SubscriptionStatusEnum.CANCELED;
            case 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD':
                return subscription_status_enum_1.SubscriptionStatusEnum.GRACE;
            case 'SUBSCRIPTION_STATE_ON_HOLD':
            case 'SUBSCRIPTION_STATE_PAUSED':
                return subscription_status_enum_1.SubscriptionStatusEnum.ON_HOLD;
            case 'SUBSCRIPTION_STATE_PENDING':
                return subscription_status_enum_1.SubscriptionStatusEnum.PENDING;
            default:
                return subscription_status_enum_1.SubscriptionStatusEnum.EXPIRED;
        }
    }
};
exports.GooglePlayClient = GooglePlayClient;
exports.GooglePlayClient = GooglePlayClient = GooglePlayClient_1 = __decorate([
    (0, common_1.Injectable)()
], GooglePlayClient);
//# sourceMappingURL=google-play.client.js.map