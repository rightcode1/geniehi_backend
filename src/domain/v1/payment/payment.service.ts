import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, IsNull, Repository, SelectQueryBuilder } from 'typeorm';

import { ResponseDto } from '../../../shared/dto/response.dto';
import { Coupon } from '../coupon/entities/coupon.entity';
import { SubscriptionPayment } from '../subscription/entities/subscription-payment.entity';
import { Subscription } from '../subscription/entities/subscription.entity';
import { SubscriptionPlatformEnum } from '../subscription/enum/subscription-platform.enum';
import { GooglePlayClient } from '../subscription/store/google-play.client';
import { SubscriptionService } from '../subscription/subscription.service';
import { User } from '../user/entities/user.entity';
import { QueryPaymentRequestDto } from './dto/req/query-payment-request.dto';
import { RefundPaymentRequestDto } from './dto/req/refund-payment-request.dto';

/** 구글 주문 번호 형식. 이 형식일 때만 구글 환불 API 로 환불할 수 있다. */
const GOOGLE_ORDER_ID_PREFIX = 'GPA.';

const APPLE_REFUND_NOTICE =
  '애플 결제는 서버에서 환불할 수 없어 직할시 내역만 환불로 처리했습니다. ' +
  '실제 환불은 회원이 애플(reportaproblem.apple.com)에 요청해야 합니다.';

type UserSummary = Pick<User, 'id' | 'username' | 'name' | 'tel'>;

function userSummary(user?: User | null): UserSummary | null {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    tel: user.tel,
  };
}

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    @InjectRepository(SubscriptionPayment)
    private readonly subscriptionPaymentRepository: Repository<SubscriptionPayment>,
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    private readonly subscriptionService: SubscriptionService,
    private readonly googlePlayClient: GooglePlayClient,
  ) {}

  private applyDateRange<T extends object>(
    qb: SelectQueryBuilder<T>,
    column: string,
    query: QueryPaymentRequestDto,
  ) {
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

  // ===================== 쿠폰 결제 =====================

  private couponPaymentOf(coupon: Coupon & { buyer?: User | null }) {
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

  /** 인앱 결제로 구매한 쿠폰 목록 (관리자 발급 쿠폰은 제외) */
  async findCouponPayments(query: QueryPaymentRequestDto) {
    const { skip, take } = query.getPagingProps();
    const qb = this.couponRepository
      .createQueryBuilder('coupon')
      .leftJoinAndSelect('coupon.company', 'company')
      .leftJoinAndMapOne(
        'coupon.buyer',
        User,
        'buyer',
        'buyer.id = coupon.userId',
      )
      .where('coupon.price IS NOT NULL')
      .orderBy('coupon.id', 'DESC')
      .skip(skip)
      .take(take);

    if (query.status === 'paid') qb.andWhere('coupon.refundedAt IS NULL');
    if (query.status === 'refunded')
      qb.andWhere('coupon.refundedAt IS NOT NULL');
    if (query.platform) {
      qb.andWhere('coupon.platform = :platform', { platform: query.platform });
    }
    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('buyer.name LIKE :search', { search })
            .orWhere('buyer.username LIKE :search', { search })
            .orWhere('buyer.tel LIKE :search', { search })
            .orWhere('company.name LIKE :search', { search });
        }),
      );
    }
    this.applyDateRange(qb, 'coupon.createdAt', query);

    const [entities, totalCount] = await qb.getManyAndCount();
    return new ResponseDto(
      entities.map((e) => this.couponPaymentOf(e)),
      query.getMeta(totalCount),
    );
  }

  /**
   * 쿠폰 결제 환불.
   * - 사용한 쿠폰은 환불할 수 없다.
   * - 구글 결제는 구글 환불 API 로 실제 환불하고, 애플 결제는 내역만 환불로 처리한다.
   * - 환불된 쿠폰은 광고에 쓸 수 없다.
   */
  async refundCouponPayment(id: number, dto: RefundPaymentRequestDto) {
    const coupon = await this.couponRepository.findOne({
      where: { id },
      relations: { company: true },
    });
    if (!coupon || coupon.price == null) {
      throw new NotFoundException(`쿠폰 결제를 찾을 수 없습니다. id=${id}`);
    }
    if (coupon.refundedAt) {
      throw new BadRequestException('이미 환불된 결제입니다.');
    }
    if (coupon.usedAt) {
      throw new BadRequestException(
        '이미 광고에 사용한 쿠폰은 환불할 수 없습니다.',
      );
    }

    // 먼저 쿠폰을 막아 환불 중에 광고에 쓰이지 않게 한다.
    const refundedAt = new Date();
    const locked = await this.couponRepository.update(
      { id, usedAt: IsNull(), refundedAt: IsNull() },
      { refundedAt, refundReason: dto.reason },
    );
    if (!locked.affected) {
      throw new BadRequestException(
        '쿠폰 상태가 바뀌었습니다. 새로고침 후 다시 시도해주세요.',
      );
    }

    let notice: string | undefined;
    try {
      if (coupon.platform === SubscriptionPlatformEnum.ANDROID) {
        if (!coupon.purchaseId?.startsWith(GOOGLE_ORDER_ID_PREFIX)) {
          throw new BadRequestException(
            '구글 주문 번호가 없는 결제(테스트 결제 등)라 자동 환불할 수 없습니다. Play Console 에서 확인해주세요.',
          );
        }
        await this.googlePlayClient.refundOrder(coupon.purchaseId, false);
      } else {
        notice = APPLE_REFUND_NOTICE;
      }
    } catch (err) {
      await this.couponRepository.update(id, {
        refundedAt: null,
        refundReason: null,
      });
      throw err;
    }

    this.logger.log(
      `쿠폰 결제 환불: couponId=${id} platform=${coupon.platform}`,
    );
    const buyer = coupon.userId
      ? await this.couponRepository.manager.findOneBy(User, {
          id: coupon.userId,
        })
      : null;
    const refunded = Object.assign(coupon, {
      refundedAt,
      refundReason: dto.reason,
      buyer,
    });
    return new ResponseDto({ ...this.couponPaymentOf(refunded), notice });
  }

  // ===================== 회비 결제 =====================

  private subscriptionPaymentOf(payment: SubscriptionPayment) {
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

  async findSubscriptionPayments(query: QueryPaymentRequestDto) {
    const { skip, take } = query.getPagingProps();
    const qb = this.subscriptionPaymentRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.user', 'user')
      .leftJoinAndSelect('payment.subscription', 'subscription')
      .orderBy('payment.paidAt', 'DESC')
      .addOrderBy('payment.id', 'DESC')
      .skip(skip)
      .take(take);

    if (query.status === 'paid') qb.andWhere('payment.refundedAt IS NULL');
    if (query.status === 'refunded')
      qb.andWhere('payment.refundedAt IS NOT NULL');
    if (query.platform) {
      qb.andWhere('payment.platform = :platform', { platform: query.platform });
    }
    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('user.name LIKE :search', { search })
            .orWhere('user.username LIKE :search', { search })
            .orWhere('user.tel LIKE :search', { search });
        }),
      );
    }
    this.applyDateRange(qb, 'payment.paidAt', query);

    const [entities, totalCount] = await qb.getManyAndCount();
    return new ResponseDto(
      entities.map((e) => this.subscriptionPaymentOf(e)),
      query.getMeta(totalCount),
    );
  }

  /**
   * 회비 결제 환불.
   * - 구글: 구글 환불 API 로 환불한다. 구독의 최신 결제를 환불하면 구독도 즉시 해지된다.
   * - 애플: 내역만 환불로 처리한다. (애플은 서버 환불 불가)
   */
  async refundSubscriptionPayment(id: number, dto: RefundPaymentRequestDto) {
    const payment = await this.subscriptionPaymentRepository.findOne({
      where: { id },
      relations: { user: true, subscription: true },
    });
    if (!payment) {
      throw new NotFoundException(`회비 결제를 찾을 수 없습니다. id=${id}`);
    }
    if (payment.refundedAt) {
      throw new BadRequestException('이미 환불된 결제입니다.');
    }

    let notice: string | undefined;
    if (payment.platform === SubscriptionPlatformEnum.ANDROID) {
      if (!payment.transactionId.startsWith(GOOGLE_ORDER_ID_PREFIX)) {
        throw new BadRequestException(
          '구글 주문 번호가 없는 결제라 자동 환불할 수 없습니다. Play Console 에서 확인해주세요.',
        );
      }
      const isLatest =
        payment.subscription?.latestTransactionId === payment.transactionId;
      await this.googlePlayClient.refundOrder(payment.transactionId, isLatest);
      notice = isLatest
        ? '구글 환불과 함께 구독이 즉시 해지되었습니다.'
        : '지난 회차 결제라 환불만 하고 현재 구독은 유지됩니다.';
    } else {
      notice = APPLE_REFUND_NOTICE;
    }

    payment.refundedAt = new Date();
    payment.refundReason = dto.reason;
    await this.subscriptionPaymentRepository.save(payment);
    this.logger.log(
      `회비 결제 환불: paymentId=${id} platform=${payment.platform}`,
    );

    // 해지가 반영되도록 구독 상태를 스토어에서 다시 가져온다. (실패해도 환불은 완료)
    if (payment.platform === SubscriptionPlatformEnum.ANDROID) {
      try {
        const refreshed = await this.subscriptionService.refreshById(
          payment.subscriptionId,
        );
        if (refreshed) payment.subscription = refreshed;
      } catch (err) {
        this.logger.warn(`구독 상태 갱신 실패: ${String(err)}`);
      }
    }

    return new ResponseDto({ ...this.subscriptionPaymentOf(payment), notice });
  }
}
