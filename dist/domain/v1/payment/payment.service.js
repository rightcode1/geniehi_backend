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
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
const subscription_payment_entity_1 = require("../subscription/entities/subscription-payment.entity");
const subscription_entity_1 = require("../subscription/entities/subscription.entity");
const subscription_platform_enum_1 = require("../subscription/enum/subscription-platform.enum");
const google_play_client_1 = require("../subscription/store/google-play.client");
const subscription_service_1 = require("../subscription/subscription.service");
const user_entity_1 = require("../user/entities/user.entity");
const GOOGLE_ORDER_ID_PREFIX = 'GPA.';
const APPLE_REFUND_NOTICE = '애플 결제는 서버에서 환불할 수 없어 직할시 내역만 환불로 처리했습니다. ' +
    '실제 환불은 회원이 애플(reportaproblem.apple.com)에 요청해야 합니다.';
function userSummary(user) {
    if (!user)
        return null;
    return {
        id: user.id,
        username: user.username,
        name: user.name,
        tel: user.tel,
    };
}
let PaymentService = PaymentService_1 = class PaymentService {
    constructor(couponRepository, subscriptionPaymentRepository, subscriptionRepository, subscriptionService, googlePlayClient) {
        this.couponRepository = couponRepository;
        this.subscriptionPaymentRepository = subscriptionPaymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.subscriptionService = subscriptionService;
        this.googlePlayClient = googlePlayClient;
        this.logger = new common_1.Logger(PaymentService_1.name);
    }
    applyDateRange(qb, column, query) {
        if (query.startDate) {
            qb.andWhere(`${column} >= :startDate`, {
                startDate: new Date(`${query.startDate}T00:00:00+09:00`),
            });
        }
        if (query.endDate) {
            const end = new Date(`${query.endDate}T00:00:00+09:00`);
            end.setDate(end.getDate() + 1);
            qb.andWhere(`${column} < :endDate`, { endDate: end });
        }
    }
    couponPaymentOf(coupon) {
        return {
            id: coupon.id,
            createdAt: coupon.createdAt,
            paidAt: coupon.createdAt,
            user: userSummary(coupon.buyer),
            company: coupon.company
                ? { id: coupon.company.id, name: coupon.company.name }
                : null,
            name: coupon.name,
            productId: coupon.productId,
            distanceKm: coupon.distanceKm,
            isNationwide: coupon.isNationwide,
            amount: coupon.price,
            platform: coupon.platform,
            environment: coupon.environment,
            transactionId: coupon.purchaseId,
            endAt: coupon.endAt,
            usedAt: coupon.usedAt,
            refundedAt: coupon.refundedAt,
            refundReason: coupon.refundReason,
            status: coupon.refundedAt
                ? '환불'
                : coupon.usedAt
                    ? '사용완료'
                    : new Date(coupon.endAt).getTime() < Date.now()
                        ? '기간 만료'
                        : '사용전',
        };
    }
    async findCouponPayments(query) {
        const { skip, take } = query.getPagingProps();
        const qb = this.couponRepository
            .createQueryBuilder('coupon')
            .leftJoinAndSelect('coupon.company', 'company')
            .leftJoinAndMapOne('coupon.buyer', user_entity_1.User, 'buyer', 'buyer.id = coupon.userId')
            .where('coupon.price IS NOT NULL')
            .orderBy('coupon.id', 'DESC')
            .skip(skip)
            .take(take);
        if (query.status === 'paid')
            qb.andWhere('coupon.refundedAt IS NULL');
        if (query.status === 'refunded')
            qb.andWhere('coupon.refundedAt IS NOT NULL');
        if (query.platform) {
            qb.andWhere('coupon.platform = :platform', { platform: query.platform });
        }
        if (query.search?.trim()) {
            const search = `%${query.search.trim()}%`;
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('buyer.name LIKE :search', { search })
                    .orWhere('buyer.username LIKE :search', { search })
                    .orWhere('buyer.tel LIKE :search', { search })
                    .orWhere('company.name LIKE :search', { search });
            }));
        }
        this.applyDateRange(qb, 'coupon.createdAt', query);
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto(entities.map((e) => this.couponPaymentOf(e)), query.getMeta(totalCount));
    }
    async refundCouponPayment(id, dto) {
        const coupon = await this.couponRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        if (!coupon || coupon.price == null) {
            throw new common_1.NotFoundException(`쿠폰 결제를 찾을 수 없습니다. id=${id}`);
        }
        if (coupon.refundedAt) {
            throw new common_1.BadRequestException('이미 환불된 결제입니다.');
        }
        if (coupon.usedAt) {
            throw new common_1.BadRequestException('이미 광고에 사용한 쿠폰은 환불할 수 없습니다.');
        }
        const refundedAt = new Date();
        const locked = await this.couponRepository.update({ id, usedAt: (0, typeorm_2.IsNull)(), refundedAt: (0, typeorm_2.IsNull)() }, { refundedAt, refundReason: dto.reason });
        if (!locked.affected) {
            throw new common_1.BadRequestException('쿠폰 상태가 바뀌었습니다. 새로고침 후 다시 시도해주세요.');
        }
        let notice;
        try {
            if (coupon.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID) {
                if (!coupon.purchaseId?.startsWith(GOOGLE_ORDER_ID_PREFIX)) {
                    throw new common_1.BadRequestException('구글 주문 번호가 없는 결제(테스트 결제 등)라 자동 환불할 수 없습니다. Play Console 에서 확인해주세요.');
                }
                await this.googlePlayClient.refundOrder(coupon.purchaseId, false);
            }
            else {
                notice = APPLE_REFUND_NOTICE;
            }
        }
        catch (err) {
            await this.couponRepository.update(id, {
                refundedAt: null,
                refundReason: null,
            });
            throw err;
        }
        this.logger.log(`쿠폰 결제 환불: couponId=${id} platform=${coupon.platform}`);
        const buyer = coupon.userId
            ? await this.couponRepository.manager.findOneBy(user_entity_1.User, {
                id: coupon.userId,
            })
            : null;
        const refunded = Object.assign(coupon, {
            refundedAt,
            refundReason: dto.reason,
            buyer,
        });
        return new response_dto_1.ResponseDto({ ...this.couponPaymentOf(refunded), notice });
    }
    subscriptionPaymentOf(payment) {
        return {
            id: payment.id,
            createdAt: payment.createdAt,
            paidAt: payment.paidAt,
            user: userSummary(payment.user),
            subscriptionId: payment.subscriptionId,
            subscriptionStatus: payment.subscription?.status ?? null,
            productId: payment.productId,
            amount: payment.amount,
            platform: payment.platform,
            environment: payment.environment,
            transactionId: payment.transactionId,
            periodEndAt: payment.periodEndAt,
            refundedAt: payment.refundedAt,
            refundReason: payment.refundReason,
            status: payment.refundedAt ? '환불' : '결제 완료',
        };
    }
    async findSubscriptionPayments(query) {
        const { skip, take } = query.getPagingProps();
        const qb = this.subscriptionPaymentRepository
            .createQueryBuilder('payment')
            .leftJoinAndSelect('payment.user', 'user')
            .leftJoinAndSelect('payment.subscription', 'subscription')
            .orderBy('payment.paidAt', 'DESC')
            .addOrderBy('payment.id', 'DESC')
            .skip(skip)
            .take(take);
        if (query.status === 'paid')
            qb.andWhere('payment.refundedAt IS NULL');
        if (query.status === 'refunded')
            qb.andWhere('payment.refundedAt IS NOT NULL');
        if (query.platform) {
            qb.andWhere('payment.platform = :platform', { platform: query.platform });
        }
        if (query.search?.trim()) {
            const search = `%${query.search.trim()}%`;
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('user.name LIKE :search', { search })
                    .orWhere('user.username LIKE :search', { search })
                    .orWhere('user.tel LIKE :search', { search });
            }));
        }
        this.applyDateRange(qb, 'payment.paidAt', query);
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto(entities.map((e) => this.subscriptionPaymentOf(e)), query.getMeta(totalCount));
    }
    async refundSubscriptionPayment(id, dto) {
        const payment = await this.subscriptionPaymentRepository.findOne({
            where: { id },
            relations: { user: true, subscription: true },
        });
        if (!payment) {
            throw new common_1.NotFoundException(`회비 결제를 찾을 수 없습니다. id=${id}`);
        }
        if (payment.refundedAt) {
            throw new common_1.BadRequestException('이미 환불된 결제입니다.');
        }
        let notice;
        if (payment.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID) {
            if (!payment.transactionId.startsWith(GOOGLE_ORDER_ID_PREFIX)) {
                throw new common_1.BadRequestException('구글 주문 번호가 없는 결제라 자동 환불할 수 없습니다. Play Console 에서 확인해주세요.');
            }
            const isLatest = payment.subscription?.latestTransactionId === payment.transactionId;
            await this.googlePlayClient.refundOrder(payment.transactionId, isLatest);
            notice = isLatest
                ? '구글 환불과 함께 구독이 즉시 해지되었습니다.'
                : '지난 회차 결제라 환불만 하고 현재 구독은 유지됩니다.';
        }
        else {
            notice = APPLE_REFUND_NOTICE;
        }
        payment.refundedAt = new Date();
        payment.refundReason = dto.reason;
        await this.subscriptionPaymentRepository.save(payment);
        this.logger.log(`회비 결제 환불: paymentId=${id} platform=${payment.platform}`);
        if (payment.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID) {
            try {
                const refreshed = await this.subscriptionService.refreshById(payment.subscriptionId);
                if (refreshed)
                    payment.subscription = refreshed;
            }
            catch (err) {
                this.logger.warn(`구독 상태 갱신 실패: ${String(err)}`);
            }
        }
        return new response_dto_1.ResponseDto({ ...this.subscriptionPaymentOf(payment), notice });
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(coupon_entity_1.Coupon)),
    __param(1, (0, typeorm_1.InjectRepository)(subscription_payment_entity_1.SubscriptionPayment)),
    __param(2, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        subscription_service_1.SubscriptionService,
        google_play_client_1.GooglePlayClient])
], PaymentService);
//# sourceMappingURL=payment.service.js.map