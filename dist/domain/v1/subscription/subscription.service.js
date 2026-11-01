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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SubscriptionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const app_store_server_library_1 = require("@apple/app-store-server-library");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const subscription_entity_1 = require("./entities/subscription.entity");
const subscription_payment_entity_1 = require("./entities/subscription-payment.entity");
const subscription_platform_enum_1 = require("./enum/subscription-platform.enum");
const subscription_status_enum_1 = require("./enum/subscription-status.enum");
const apple_store_client_1 = require("./store/apple-store.client");
const google_play_client_1 = require("./store/google-play.client");
const GOOGLE_PRODUCT_TYPE_ONE_TIME = 2;
const DEFAULT_SUBSCRIPTION_PRICE = 40000;
const DEFAULT_PRODUCT_IDS = 'jikhalsi_membership_monthly';
let SubscriptionService = SubscriptionService_1 = class SubscriptionService {
    constructor(subscriptionRepository, paymentRepository, couponRepository, appleStoreClient, googlePlayClient) {
        this.subscriptionRepository = subscriptionRepository;
        this.paymentRepository = paymentRepository;
        this.couponRepository = couponRepository;
        this.appleStoreClient = appleStoreClient;
        this.googlePlayClient = googlePlayClient;
        this.logger = new common_1.Logger(SubscriptionService_1.name);
    }
    get productIds() {
        return (process.env.SUBSCRIPTION_PRODUCT_IDS ?? DEFAULT_PRODUCT_IDS)
            .split(',')
            .map((id) => id.trim())
            .filter(Boolean);
    }
    async verify(user, requestDto) {
        const state = await this.fetchVerifiedState(requestDto, [
            String(user.sub),
            SubscriptionService_1.accountIdOf(user.username),
        ]);
        const existing = await this.findLinkable(state.storeKey, user.sub);
        const saved = await this.applyState(state, user.sub, existing);
        return new response_dto_1.ResponseDto(this.toResponse(saved));
    }
    async findMine(user) {
        const subscriptions = await this.subscriptionRepository.find({
            where: { userId: user.sub },
            order: { expiresAt: { direction: 'DESC', nulls: 'LAST' }, id: 'DESC' },
        });
        let subscription = subscriptions.find((item) => subscription_status_enum_1.ENTITLED_SUBSCRIPTION_STATUSES.includes(item.status)) ?? subscriptions[0];
        if (subscription &&
            subscription_status_enum_1.ENTITLED_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
            subscription.expiresAt &&
            subscription.expiresAt.getTime() <= Date.now()) {
            subscription = await this.refresh(subscription).catch((err) => {
                this.logger.warn(`구독 상태 갱신 실패: id=${subscription.id} ${String(err)}`);
                return subscription;
            });
        }
        return new response_dto_1.ResponseDto(this.toResponse(subscription));
    }
    static accountIdOf(username) {
        return (0, crypto_1.createHash)('sha256').update(username).digest('hex');
    }
    async verifyForSignUp(proof, username) {
        const state = await this.fetchVerifiedState(proof, [
            SubscriptionService_1.accountIdOf(username),
        ]);
        if (!this.isEntitled(state.status, state.expiresAt)) {
            throw new common_1.BadRequestException('구독 결제가 완료되지 않아 가입할 수 없습니다. 결제 상태를 확인해주세요.');
        }
        await this.findLinkable(state.storeKey);
        return state;
    }
    async linkForSignUp(manager, state, userId) {
        const repository = manager.getRepository(subscription_entity_1.Subscription);
        const existing = await repository.findOne({
            where: { storeKey: state.storeKey },
            withDeleted: true,
        });
        return this.applyState(state, userId, existing, manager);
    }
    async fetchVerifiedState(proof, allowedAccountIds) {
        const state = proof.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.IOS
            ? await this.appleStoreClient.getSubscriptionState(proof.transactionId)
            : await this.googlePlayClient.getSubscriptionState(proof.purchaseToken);
        if (!this.productIds.includes(state.productId)) {
            throw new common_1.BadRequestException(`판매 중인 구독 상품이 아닙니다. productId=${state.productId}`);
        }
        if (state.accountId && !allowedAccountIds.includes(state.accountId)) {
            throw new common_1.ForbiddenException('다른 계정으로 결제된 구독입니다.');
        }
        return state;
    }
    async findLinkable(storeKey, userId) {
        const existing = await this.subscriptionRepository.findOne({
            where: { storeKey },
            relations: { user: true },
            withDeleted: true,
        });
        if (existing &&
            existing.userId !== userId &&
            existing.user &&
            !existing.user.deletedAt) {
            throw new common_1.ConflictException('이미 다른 계정에 연결된 구독입니다.');
        }
        return existing;
    }
    isEntitled(status, expiresAt) {
        return this.toResponse(Object.assign(new subscription_entity_1.Subscription(), { status, expiresAt })).isActive;
    }
    async hasActiveSubscription(userId) {
        const subscriptions = await this.subscriptionRepository.findBy({ userId });
        return subscriptions.some((item) => this.toResponse(item).isActive);
    }
    async handleAppleNotification(signedPayload) {
        const { notification, transactionId, isConsumable } = await this.appleStoreClient.decodeNotification(signedPayload);
        this.logger.log(`애플 알림: ${notification.notificationType}/${notification.subtype ?? '-'} transactionId=${transactionId ?? '-'}`);
        if (!transactionId)
            return new response_dto_1.ResponseDto();
        if (isConsumable) {
            if (notification.notificationType === app_store_server_library_1.NotificationTypeV2.REFUND) {
                await this.markCouponRefundedByStore(transactionId, '애플 환불');
            }
            return new response_dto_1.ResponseDto();
        }
        const state = await this.appleStoreClient.getSubscriptionState(transactionId);
        await this.applyNotificationState(state);
        return new response_dto_1.ResponseDto();
    }
    async handleGoogleNotification(requestDto, token) {
        const expectedToken = process.env.GOOGLE_RTDN_TOKEN;
        if (!expectedToken || token !== expectedToken) {
            throw new common_1.UnauthorizedException();
        }
        const data = requestDto.message?.data;
        if (!data)
            return new response_dto_1.ResponseDto();
        let payload;
        try {
            payload = JSON.parse(Buffer.from(data, 'base64').toString('utf8'));
        }
        catch {
            throw new common_1.BadRequestException('알림 데이터를 해석할 수 없습니다.');
        }
        const voided = payload.voidedPurchaseNotification;
        if (voided?.orderId &&
            payload.packageName === this.googlePlayClient.packageName) {
            this.logger.log(`구글 환불 알림: orderId=${voided.orderId} productType=${voided.productType ?? '-'}`);
            if (voided.productType === GOOGLE_PRODUCT_TYPE_ONE_TIME) {
                await this.markCouponRefundedByStore(voided.orderId, '구글 환불');
            }
            else {
                await this.markPaymentRefundedByStore(voided.orderId, '구글 환불');
            }
            return new response_dto_1.ResponseDto();
        }
        const purchaseToken = payload.subscriptionNotification?.purchaseToken;
        this.logger.log(`구글 알림: type=${payload.subscriptionNotification?.notificationType ?? '-'} package=${payload.packageName}`);
        if (!purchaseToken ||
            payload.packageName !== this.googlePlayClient.packageName) {
            return new response_dto_1.ResponseDto();
        }
        const state = await this.googlePlayClient.getSubscriptionState(purchaseToken);
        await this.applyNotificationState(state);
        return new response_dto_1.ResponseDto();
    }
    async applyNotificationState(state) {
        const existing = await this.subscriptionRepository.findOneBy({
            storeKey: state.storeKey,
        });
        if (existing) {
            await this.applyState(state, existing.userId, existing);
            return;
        }
        if (state.linkedStoreKey) {
            const linked = await this.subscriptionRepository.findOneBy({
                storeKey: state.linkedStoreKey,
            });
            if (linked) {
                await this.applyState(state, linked.userId);
            }
        }
    }
    async refreshById(subscriptionId) {
        const subscription = await this.subscriptionRepository.findOneBy({
            id: subscriptionId,
        });
        if (!subscription)
            return null;
        return this.refresh(subscription);
    }
    async refresh(subscription) {
        const state = subscription.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.IOS
            ? await this.appleStoreClient.getSubscriptionState(subscription.latestTransactionId ?? subscription.storeKey)
            : await this.googlePlayClient.getSubscriptionState(subscription.storeKey);
        return this.applyState(state, subscription.userId, subscription);
    }
    async applyState(state, userId, existing, manager) {
        const repository = manager
            ? manager.getRepository(subscription_entity_1.Subscription)
            : this.subscriptionRepository;
        const entity = existing ?? new subscription_entity_1.Subscription();
        Object.assign(entity, {
            userId,
            platform: state.platform,
            productId: state.productId,
            storeKey: state.storeKey,
            latestTransactionId: state.latestTransactionId,
            status: state.status,
            expiresAt: state.expiresAt,
            autoRenewing: state.autoRenewing,
            environment: state.environment,
        });
        const saved = await repository.save(entity);
        await this.recordPayment(saved, state, manager);
        if (state.linkedStoreKey) {
            await repository.update({ storeKey: state.linkedStoreKey, userId }, { status: subscription_status_enum_1.SubscriptionStatusEnum.EXPIRED, autoRenewing: false });
        }
        return saved;
    }
    async markCouponRefundedByStore(purchaseId, reason) {
        const result = await this.couponRepository.update({ purchaseId, refundedAt: (0, typeorm_2.IsNull)() }, { refundedAt: new Date(), refundReason: reason });
        if (result.affected) {
            this.logger.log(`쿠폰 스토어 환불 반영: purchaseId=${purchaseId}`);
        }
    }
    async markPaymentRefundedByStore(transactionId, reason) {
        await this.paymentRepository.update({ transactionId, refundedAt: (0, typeorm_2.IsNull)() }, { refundedAt: new Date(), refundReason: reason });
    }
    async recordPayment(subscription, state, manager) {
        const transactionId = state.latestTransactionId;
        if (!transactionId || state.status === subscription_status_enum_1.SubscriptionStatusEnum.PENDING) {
            return;
        }
        const repository = manager
            ? manager.getRepository(subscription_payment_entity_1.SubscriptionPayment)
            : this.paymentRepository;
        const existing = await repository.findOneBy({ transactionId });
        if (!existing) {
            if (state.status === subscription_status_enum_1.SubscriptionStatusEnum.REVOKED)
                return;
            await repository
                .createQueryBuilder()
                .insert()
                .values({
                subscriptionId: subscription.id,
                userId: subscription.userId,
                platform: state.platform,
                productId: state.productId,
                transactionId,
                amount: Number(process.env.SUBSCRIPTION_PRICE ?? DEFAULT_SUBSCRIPTION_PRICE),
                paidAt: new Date(),
                periodEndAt: state.expiresAt ?? null,
                environment: state.environment ?? null,
            })
                .orIgnore()
                .execute();
            return;
        }
        if (state.status === subscription_status_enum_1.SubscriptionStatusEnum.REVOKED &&
            !existing.refundedAt) {
            existing.refundedAt = new Date();
            existing.refundReason = existing.refundReason ?? '스토어 환불/취소';
            await repository.save(existing);
        }
    }
    toResponse(subscription) {
        if (!subscription)
            return { isActive: false };
        const notExpired = subscription.status === subscription_status_enum_1.SubscriptionStatusEnum.GRACE ||
            (!!subscription.expiresAt &&
                subscription.expiresAt.getTime() > Date.now());
        return {
            isActive: subscription_status_enum_1.ENTITLED_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
                notExpired,
            status: subscription.status,
            platform: subscription.platform,
            productId: subscription.productId,
            expiresAt: subscription.expiresAt,
            autoRenewing: subscription.autoRenewing,
            startedAt: subscription.createdAt,
        };
    }
};
exports.SubscriptionService = SubscriptionService;
exports.SubscriptionService = SubscriptionService = SubscriptionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __param(1, (0, typeorm_1.InjectRepository)(subscription_payment_entity_1.SubscriptionPayment)),
    __param(2, (0, typeorm_1.InjectRepository)(coupon_entity_1.Coupon)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        apple_store_client_1.AppleStoreClient,
        google_play_client_1.GooglePlayClient])
], SubscriptionService);
//# sourceMappingURL=subscription.service.js.map