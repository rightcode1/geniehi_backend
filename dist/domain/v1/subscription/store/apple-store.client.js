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
var AppleStoreClient_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppleStoreClient = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const app_store_server_library_1 = require("@apple/app-store-server-library");
const common_1 = require("@nestjs/common");
const subscription_platform_enum_1 = require("../enum/subscription-platform.enum");
const subscription_status_enum_1 = require("../enum/subscription-status.enum");
const TRANSACTION_ID_NOT_FOUND = 4040010;
const ROOT_CA_DIR = path.resolve(process.cwd(), 'secure/apple-root-ca');
let AppleStoreClient = AppleStoreClient_1 = class AppleStoreClient {
    constructor() {
        this.logger = new common_1.Logger(AppleStoreClient_1.name);
    }
    get bundleId() {
        return process.env.APPLE_BUNDLE_ID ?? '';
    }
    init() {
        if (this.clients && this.verifiers) {
            return { clients: this.clients, verifiers: this.verifiers };
        }
        const issuerId = process.env.APPLE_IAP_ISSUER_ID;
        const keyId = process.env.APPLE_IAP_KEY_ID;
        const keyPath = process.env.APPLE_IAP_PRIVATE_KEY_PATH;
        const appAppleId = Number(process.env.APPLE_APP_ID);
        if (!issuerId || !keyId || !keyPath || !this.bundleId || !appAppleId) {
            throw new common_1.ServiceUnavailableException('애플 인앱결제 설정이 되어있지 않습니다.');
        }
        const signingKey = fs.readFileSync(path.resolve(process.cwd(), keyPath), 'utf8');
        const rootCertificates = fs
            .readdirSync(ROOT_CA_DIR)
            .filter((file) => file.endsWith('.cer'))
            .map((file) => fs.readFileSync(path.join(ROOT_CA_DIR, file)));
        const environments = [app_store_server_library_1.Environment.PRODUCTION, app_store_server_library_1.Environment.SANDBOX];
        this.clients = new Map(environments.map((env) => [
            env,
            new app_store_server_library_1.AppStoreServerAPIClient(signingKey, keyId, issuerId, this.bundleId, env),
        ]));
        this.verifiers = new Map(environments.map((env) => [
            env,
            new app_store_server_library_1.SignedDataVerifier(rootCertificates, true, env, this.bundleId, appAppleId),
        ]));
        return { clients: this.clients, verifiers: this.verifiers };
    }
    async getSubscriptionState(transactionId) {
        const { clients } = this.init();
        for (const env of [app_store_server_library_1.Environment.PRODUCTION, app_store_server_library_1.Environment.SANDBOX]) {
            try {
                return await this.getSubscriptionStateIn(env, clients.get(env), transactionId);
            }
            catch (err) {
                if (env === app_store_server_library_1.Environment.PRODUCTION &&
                    err instanceof app_store_server_library_1.APIException &&
                    err.apiError === TRANSACTION_ID_NOT_FOUND) {
                    continue;
                }
                if (err instanceof app_store_server_library_1.APIException) {
                    this.logger.warn(`App Store API 오류: env=${env} status=${err.httpStatusCode} apiError=${err.apiError} ${err.errorMessage}`);
                    throw new common_1.BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
                }
                throw err;
            }
        }
        throw new common_1.BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
    }
    async getProductPurchase(transactionId) {
        const { clients, verifiers } = this.init();
        for (const env of [app_store_server_library_1.Environment.PRODUCTION, app_store_server_library_1.Environment.SANDBOX]) {
            try {
                const { signedTransactionInfo } = await clients
                    .get(env)
                    .getTransactionInfo(transactionId);
                if (!signedTransactionInfo) {
                    throw new common_1.BadRequestException('애플 거래 정보가 없습니다.');
                }
                const transaction = await verifiers
                    .get(env)
                    .verifyAndDecodeTransaction(signedTransactionInfo);
                if (transaction.type !== app_store_server_library_1.Type.CONSUMABLE) {
                    throw new common_1.BadRequestException('소모성 상품 거래가 아닙니다.');
                }
                if (transaction.revocationDate) {
                    throw new common_1.BadRequestException('환불되었거나 취소된 거래입니다.');
                }
                if (!transaction.productId || !transaction.transactionId) {
                    throw new common_1.BadRequestException('애플 거래 정보가 올바르지 않습니다.');
                }
                return {
                    productId: transaction.productId,
                    transactionKey: transaction.transactionId,
                    environment: String(transaction.environment ?? env),
                };
            }
            catch (err) {
                if (env === app_store_server_library_1.Environment.PRODUCTION &&
                    err instanceof app_store_server_library_1.APIException &&
                    err.apiError === TRANSACTION_ID_NOT_FOUND) {
                    continue;
                }
                if (err instanceof app_store_server_library_1.APIException) {
                    this.logger.warn(`App Store API 오류: env=${env} status=${err.httpStatusCode} apiError=${err.apiError} ${err.errorMessage}`);
                    throw new common_1.BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
                }
                throw err;
            }
        }
        throw new common_1.BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
    }
    async getSubscriptionStateIn(env, client, transactionId) {
        const verifier = this.verifiers.get(env);
        const { signedTransactionInfo } = await client.getTransactionInfo(transactionId);
        if (!signedTransactionInfo) {
            throw new common_1.BadRequestException('애플 거래 정보가 없습니다.');
        }
        const transaction = await verifier.verifyAndDecodeTransaction(signedTransactionInfo);
        const originalTransactionId = transaction.originalTransactionId;
        if (!originalTransactionId) {
            throw new common_1.BadRequestException('구독 거래가 아닙니다.');
        }
        const statusResponse = await client.getAllSubscriptionStatuses(originalTransactionId);
        const lastTransaction = statusResponse.data
            ?.flatMap((group) => group.lastTransactions ?? [])
            .find((item) => item.originalTransactionId === originalTransactionId);
        const latest = lastTransaction?.signedTransactionInfo
            ? await verifier.verifyAndDecodeTransaction(lastTransaction.signedTransactionInfo)
            : transaction;
        const renewal = lastTransaction?.signedRenewalInfo
            ? await verifier.verifyAndDecodeRenewalInfo(lastTransaction.signedRenewalInfo)
            : undefined;
        const autoRenewing = renewal?.autoRenewStatus === app_store_server_library_1.AutoRenewStatus.ON;
        return {
            platform: subscription_platform_enum_1.SubscriptionPlatformEnum.IOS,
            storeKey: originalTransactionId,
            productId: latest.productId ?? transaction.productId ?? '',
            latestTransactionId: latest.transactionId,
            status: this.toStatus(lastTransaction?.status, latest, autoRenewing),
            expiresAt: latest.expiresDate ? new Date(latest.expiresDate) : undefined,
            autoRenewing,
            environment: String(latest.environment ?? env),
        };
    }
    toStatus(status, latest, autoRenewing) {
        if (latest.revocationDate)
            return subscription_status_enum_1.SubscriptionStatusEnum.REVOKED;
        switch (status) {
            case app_store_server_library_1.Status.ACTIVE:
                return autoRenewing
                    ? subscription_status_enum_1.SubscriptionStatusEnum.ACTIVE
                    : subscription_status_enum_1.SubscriptionStatusEnum.CANCELED;
            case app_store_server_library_1.Status.BILLING_GRACE_PERIOD:
                return subscription_status_enum_1.SubscriptionStatusEnum.GRACE;
            case app_store_server_library_1.Status.BILLING_RETRY:
                return subscription_status_enum_1.SubscriptionStatusEnum.ON_HOLD;
            case app_store_server_library_1.Status.REVOKED:
                return subscription_status_enum_1.SubscriptionStatusEnum.REVOKED;
            case app_store_server_library_1.Status.EXPIRED:
                return subscription_status_enum_1.SubscriptionStatusEnum.EXPIRED;
            default:
                return latest.expiresDate && latest.expiresDate > Date.now()
                    ? subscription_status_enum_1.SubscriptionStatusEnum.ACTIVE
                    : subscription_status_enum_1.SubscriptionStatusEnum.EXPIRED;
        }
    }
    async decodeNotification(signedPayload) {
        const { verifiers } = this.init();
        for (const env of [app_store_server_library_1.Environment.PRODUCTION, app_store_server_library_1.Environment.SANDBOX]) {
            try {
                const verifier = verifiers.get(env);
                const notification = await verifier.verifyAndDecodeNotification(signedPayload);
                const signedTransactionInfo = notification.data?.signedTransactionInfo;
                const transaction = signedTransactionInfo
                    ? await verifier.verifyAndDecodeTransaction(signedTransactionInfo)
                    : undefined;
                return {
                    notification,
                    transactionId: transaction?.transactionId,
                    isConsumable: transaction?.type === app_store_server_library_1.Type.CONSUMABLE,
                };
            }
            catch (err) {
                if (env === app_store_server_library_1.Environment.SANDBOX) {
                    this.logger.warn(`애플 알림 검증 실패: ${String(err)}`);
                    throw new common_1.BadRequestException('유효하지 않은 알림입니다.');
                }
            }
        }
        throw new common_1.BadRequestException('유효하지 않은 알림입니다.');
    }
};
exports.AppleStoreClient = AppleStoreClient;
exports.AppleStoreClient = AppleStoreClient = AppleStoreClient_1 = __decorate([
    (0, common_1.Injectable)()
], AppleStoreClient);
//# sourceMappingURL=apple-store.client.js.map