import * as path from 'path';
import {
  androidpublisher,
  androidpublisher_v3,
  auth,
} from '@googleapis/androidpublisher';
import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../enum/subscription-status.enum';
import { StoreSubscriptionState } from './store-subscription-state';

/**
 * Google Play Developer API 클라이언트
 *
 * 필요한 환경 변수
 * - GOOGLE_PLAY_PACKAGE_NAME        : 앱 패키지명
 * - GOOGLE_PLAY_SERVICE_ACCOUNT_PATH : Play Console 에 권한이 부여된 서비스 계정 JSON 파일 경로
 */
@Injectable()
export class GooglePlayClient {
  private readonly logger = new Logger(GooglePlayClient.name);
  private publisher?: androidpublisher_v3.Androidpublisher;

  get packageName() {
    return process.env.GOOGLE_PLAY_PACKAGE_NAME ?? '';
  }

  private init() {
    if (this.publisher) return this.publisher;

    const keyPath = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_PATH;
    if (!keyPath || !this.packageName) {
      throw new ServiceUnavailableException(
        '구글 인앱결제 설정이 되어있지 않습니다.',
      );
    }

    this.publisher = androidpublisher({
      version: 'v3',
      auth: new auth.GoogleAuth({
        keyFile: path.resolve(process.cwd(), keyPath),
        scopes: ['https://www.googleapis.com/auth/androidpublisher'],
      }),
    });
    return this.publisher;
  }

  /**
   * 구매 토큰으로 구독 상태를 조회한다. 미확인(acknowledge) 구매는 확인 처리한다.
   * (3일 내 확인하지 않으면 구글이 자동 환불한다)
   */
  async getSubscriptionState(
    purchaseToken: string,
  ): Promise<StoreSubscriptionState> {
    const publisher = this.init();

    let purchase: androidpublisher_v3.Schema$SubscriptionPurchaseV2;
    try {
      const res = await publisher.purchases.subscriptionsv2.get({
        packageName: this.packageName,
        token: purchaseToken,
      });
      purchase = res.data;
    } catch (err) {
      this.logger.warn(`Google Play API 오류: ${String(err)}`);
      throw new BadRequestException('구글 결제 정보를 확인할 수 없습니다.');
    }

    // 단일 상품 구독이므로 만료일이 가장 늦은 항목을 기준으로 한다.
    const lineItem = [...(purchase.lineItems ?? [])].sort(
      (a, b) =>
        new Date(b.expiryTime ?? 0).getTime() -
        new Date(a.expiryTime ?? 0).getTime(),
    )[0];
    if (!lineItem?.productId) {
      throw new BadRequestException('구독 상품 정보가 없습니다.');
    }

    const autoRenewing = lineItem.autoRenewingPlan?.autoRenewEnabled === true;
    const status = this.toStatus(purchase.subscriptionState, autoRenewing);

    if (
      purchase.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING' &&
      status !== SubscriptionStatusEnum.PENDING
    ) {
      await publisher.purchases.subscriptions
        .acknowledge({
          packageName: this.packageName,
          subscriptionId: lineItem.productId,
          token: purchaseToken,
        })
        .catch((err) =>
          this.logger.warn(`구독 확인(acknowledge) 실패: ${String(err)}`),
        );
    }

    return {
      platform: SubscriptionPlatformEnum.ANDROID,
      storeKey: purchaseToken,
      productId: lineItem.productId,
      latestTransactionId: lineItem.latestSuccessfulOrderId ?? undefined,
      status,
      expiresAt: lineItem.expiryTime
        ? new Date(lineItem.expiryTime)
        : undefined,
      autoRenewing,
      environment: purchase.testPurchase ? 'Test' : 'Production',
      accountId:
        purchase.externalAccountIdentifiers?.obfuscatedExternalAccountId ??
        undefined,
      linkedStoreKey: purchase.linkedPurchaseToken ?? undefined,
    };
  }

  private toStatus(
    state: string | null | undefined,
    autoRenewing: boolean,
  ): SubscriptionStatusEnum {
    switch (state) {
      case 'SUBSCRIPTION_STATE_ACTIVE':
        return autoRenewing
          ? SubscriptionStatusEnum.ACTIVE
          : SubscriptionStatusEnum.CANCELED;
      case 'SUBSCRIPTION_STATE_CANCELED':
        return SubscriptionStatusEnum.CANCELED;
      case 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD':
        return SubscriptionStatusEnum.GRACE;
      case 'SUBSCRIPTION_STATE_ON_HOLD':
      case 'SUBSCRIPTION_STATE_PAUSED':
        return SubscriptionStatusEnum.ON_HOLD;
      case 'SUBSCRIPTION_STATE_PENDING':
        return SubscriptionStatusEnum.PENDING;
      default:
        // EXPIRED, PENDING_PURCHASE_CANCELED 등
        return SubscriptionStatusEnum.EXPIRED;
    }
  }
}
