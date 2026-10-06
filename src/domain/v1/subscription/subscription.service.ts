import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'crypto';
import { EntityManager, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionPlatformEnum } from './enum/subscription-platform.enum';
import {
  ENTITLED_SUBSCRIPTION_STATUSES,
  SubscriptionStatusEnum,
} from './enum/subscription-status.enum';
import { VerifySubscriptionRequestDto } from './dto/req/verify-subscription-request.dto';
import { SubscriptionResponseDto } from './dto/res/subscription-response.dto';
import { GoogleNotificationRequestDto } from './dto/req/google-notification-request.dto';
import { AppleStoreClient } from './store/apple-store.client';
import { GooglePlayClient } from './store/google-play.client';
import { StoreSubscriptionState } from './store/store-subscription-state';

/** 구글 실시간 개발자 알림 데이터 (message.data 를 base64 디코딩한 JSON) */
interface GoogleNotificationPayload {
  packageName?: string;
  subscriptionNotification?: {
    notificationType?: number;
    purchaseToken?: string;
  };
}

/** 판매 중인 구독 상품 id (콤마 구분). 스토어 콘솔의 상품 id 와 일치해야 한다. */
const DEFAULT_PRODUCT_IDS = 'jikhalsi_membership_monthly';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    private readonly appleStoreClient: AppleStoreClient,
    private readonly googlePlayClient: GooglePlayClient,
  ) {}

  private get productIds() {
    return (process.env.SUBSCRIPTION_PRODUCT_IDS ?? DEFAULT_PRODUCT_IDS)
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
  }

  /**
   * 앱에서 결제한 구독을 스토어에서 검증하고, 로그인한 유저에게 연결한다.
   */
  async verify(
    user: CustomJwtPayload,
    requestDto: VerifySubscriptionRequestDto,
  ) {
    const state = await this.fetchVerifiedState(requestDto, [
      String(user.sub),
      SubscriptionService.accountIdOf(user.username),
    ]);

    const existing = await this.findLinkable(state.storeKey, user.sub);

    const saved = await this.applyState(state, user.sub, existing);
    return new ResponseDto(this.toResponse(saved));
  }

  /**
   * 내 구독 상태를 조회한다.
   * 혜택 기간이 지났는데 상태가 갱신되지 않은 경우(스토어 알림 누락 등) 스토어에서 다시 조회한다.
   */
  async findMine(user: CustomJwtPayload) {
    // 혜택 상태인 구독을 우선하고, 없으면 가장 최근 구독을 기준으로 한다.
    const subscriptions = await this.subscriptionRepository.find({
      where: { userId: user.sub },
      order: { expiresAt: { direction: 'DESC', nulls: 'LAST' }, id: 'DESC' },
    });
    let subscription =
      subscriptions.find((item) =>
        ENTITLED_SUBSCRIPTION_STATUSES.includes(item.status),
      ) ?? subscriptions[0];

    if (
      subscription &&
      ENTITLED_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
      subscription.expiresAt &&
      subscription.expiresAt.getTime() <= Date.now()
    ) {
      subscription = await this.refresh(subscription).catch((err) => {
        this.logger.warn(
          `구독 상태 갱신 실패: id=${subscription.id} ${String(err)}`,
        );
        return subscription;
      });
    }

    return new ResponseDto(this.toResponse(subscription));
  }

  /**
   * 결제 계정 식별자 (구글 obfuscatedAccountId). 가입 전에도 알 수 있도록 계정(username)의 해시를 사용한다.
   * 앱의 subscriptionAccountId() 와 동일해야 한다.
   */
  static accountIdOf(username: string) {
    return createHash('sha256').update(username).digest('hex');
  }

  /**
   * 회원가입 시 구독 결제를 검증한다. (유저 생성 전 호출)
   * 결제가 확인되지 않으면 가입할 수 없다.
   */
  async verifyForSignUp(
    proof: VerifySubscriptionRequestDto,
    username: string,
  ): Promise<StoreSubscriptionState> {
    const state = await this.fetchVerifiedState(proof, [
      SubscriptionService.accountIdOf(username),
    ]);

    if (!this.isEntitled(state.status, state.expiresAt)) {
      throw new BadRequestException(
        '구독 결제가 완료되지 않아 가입할 수 없습니다. 결제 상태를 확인해주세요.',
      );
    }

    await this.findLinkable(state.storeKey);
    return state;
  }

  /**
   * 회원가입 트랜잭션 안에서 검증된 구독을 새 유저에게 연결한다.
   */
  async linkForSignUp(
    manager: EntityManager,
    state: StoreSubscriptionState,
    userId: number,
  ) {
    const repository = manager.getRepository(Subscription);
    const existing = await repository.findOne({
      where: { storeKey: state.storeKey },
      withDeleted: true,
    });
    return this.applyState(state, userId, existing, manager);
  }

  /**
   * 스토어에서 구독 상태를 조회하고 상품/결제 계정을 확인한다.
   * @param allowedAccountIds 구글 결제 계정 식별자로 허용되는 값 (값이 없는 결제는 통과)
   */
  private async fetchVerifiedState(
    proof: VerifySubscriptionRequestDto,
    allowedAccountIds: string[],
  ) {
    const state =
      proof.platform === SubscriptionPlatformEnum.IOS
        ? await this.appleStoreClient.getSubscriptionState(proof.transactionId!)
        : await this.googlePlayClient.getSubscriptionState(
            proof.purchaseToken!,
          );

    if (!this.productIds.includes(state.productId)) {
      throw new BadRequestException(
        `판매 중인 구독 상품이 아닙니다. productId=${state.productId}`,
      );
    }

    if (state.accountId && !allowedAccountIds.includes(state.accountId)) {
      throw new ForbiddenException('다른 계정으로 결제된 구독입니다.');
    }

    return state;
  }

  /**
   * 해당 구독을 연결할 수 있는지 확인한다.
   * 다른(탈퇴하지 않은) 유저에게 이미 연결되어 있으면 거절하고, 탈퇴한 유저의 구독은 다시 연결할 수 있다.
   */
  private async findLinkable(storeKey: string, userId?: number) {
    const existing = await this.subscriptionRepository.findOne({
      where: { storeKey },
      relations: { user: true },
      withDeleted: true,
    });
    if (
      existing &&
      existing.userId !== userId &&
      existing.user &&
      !existing.user.deletedAt
    ) {
      throw new ConflictException('이미 다른 계정에 연결된 구독입니다.');
    }
    return existing;
  }

  private isEntitled(status: SubscriptionStatusEnum, expiresAt?: Date) {
    return this.toResponse(
      Object.assign(new Subscription(), { status, expiresAt }),
    ).isActive;
  }

  /**
   * 구독 혜택 이용 가능 여부 (다른 도메인에서 사업자 기능 이용 권한 확인 시 사용)
   */
  async hasActiveSubscription(userId: number) {
    const subscriptions = await this.subscriptionRepository.findBy({ userId });
    return subscriptions.some((item) => this.toResponse(item).isActive);
  }

  /**
   * App Store Server Notifications V2
   */
  async handleAppleNotification(signedPayload: string) {
    const { notification, transactionId } =
      await this.appleStoreClient.decodeNotification(signedPayload);
    this.logger.log(
      `애플 알림: ${notification.notificationType}/${notification.subtype ?? '-'} transactionId=${transactionId ?? '-'}`,
    );

    if (!transactionId) return new ResponseDto();

    const state =
      await this.appleStoreClient.getSubscriptionState(transactionId);
    await this.applyNotificationState(state);
    return new ResponseDto();
  }

  /**
   * Google Play 실시간 개발자 알림 (Pub/Sub 푸시)
   * Pub/Sub 푸시 URL 에 ?token=GOOGLE_RTDN_TOKEN 을 붙여 요청 출처를 확인한다.
   */
  async handleGoogleNotification(
    requestDto: GoogleNotificationRequestDto,
    token?: string,
  ) {
    const expectedToken = process.env.GOOGLE_RTDN_TOKEN;
    if (!expectedToken || token !== expectedToken) {
      throw new UnauthorizedException();
    }

    const data = requestDto.message?.data;
    if (!data) return new ResponseDto();

    let payload: GoogleNotificationPayload;
    try {
      payload = JSON.parse(
        Buffer.from(data, 'base64').toString('utf8'),
      ) as GoogleNotificationPayload;
    } catch {
      throw new BadRequestException('알림 데이터를 해석할 수 없습니다.');
    }

    const purchaseToken = payload.subscriptionNotification?.purchaseToken;
    this.logger.log(
      `구글 알림: type=${payload.subscriptionNotification?.notificationType ?? '-'} package=${payload.packageName}`,
    );
    if (
      !purchaseToken ||
      payload.packageName !== this.googlePlayClient.packageName
    ) {
      return new ResponseDto();
    }

    const state =
      await this.googlePlayClient.getSubscriptionState(purchaseToken);
    await this.applyNotificationState(state);
    return new ResponseDto();
  }

  /**
   * 스토어 알림으로 받은 상태를 반영한다.
   * 앱에서 아직 검증 요청을 하지 않은 구독은 유저를 알 수 없으므로,
   * 구글 재구독/업그레이드(linkedPurchaseToken)로 이전 구독을 찾을 수 있는 경우에만 새로 등록한다.
   */
  private async applyNotificationState(state: StoreSubscriptionState) {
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

  private async refresh(subscription: Subscription) {
    const state =
      subscription.platform === SubscriptionPlatformEnum.IOS
        ? await this.appleStoreClient.getSubscriptionState(
            subscription.latestTransactionId ?? subscription.storeKey,
          )
        : await this.googlePlayClient.getSubscriptionState(
            subscription.storeKey,
          );
    return this.applyState(state, subscription.userId, subscription);
  }

  private async applyState(
    state: StoreSubscriptionState,
    userId: number,
    existing?: Subscription | null,
    manager?: EntityManager,
  ) {
    const repository = manager
      ? manager.getRepository(Subscription)
      : this.subscriptionRepository;
    const entity = existing ?? new Subscription();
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

    // 구글 재구독/업그레이드 시 이전 구매 토큰은 더 이상 유효하지 않다.
    if (state.linkedStoreKey) {
      await repository.update(
        { storeKey: state.linkedStoreKey, userId },
        { status: SubscriptionStatusEnum.EXPIRED, autoRenewing: false },
      );
    }

    return saved;
  }

  private toResponse(
    subscription?: Subscription | null,
  ): SubscriptionResponseDto {
    if (!subscription) return { isActive: false };

    const notExpired =
      subscription.status === SubscriptionStatusEnum.GRACE ||
      (!!subscription.expiresAt &&
        subscription.expiresAt.getTime() > Date.now());

    return {
      isActive:
        ENTITLED_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
        notExpired,
      status: subscription.status,
      platform: subscription.platform,
      productId: subscription.productId,
      expiresAt: subscription.expiresAt,
      autoRenewing: subscription.autoRenewing,
      startedAt: subscription.createdAt,
    };
  }
}
