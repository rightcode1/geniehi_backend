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
import { StoreProductPurchase } from './store-product-purchase';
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

  /**
   * 소모성 인앱 상품 구매를 확인한다. (반경 쿠폰)
   * 결제 완료(purchaseState=0) 상태가 아니면 예외. consume 은 앱에서 쿠폰 발급 후 처리한다.
   */
  async getProductPurchase(
    productId: string,
    purchaseToken: string,
  ): Promise<StoreProductPurchase> {
    const publisher = this.init();

    let purchase: androidpublisher_v3.Schema$ProductPurchase;
    try {
      const res = await publisher.purchases.products.get({
        packageName: this.packageName,
        productId,
        token: purchaseToken,
      });
      purchase = res.data;
    } catch (err) {
      this.logger.warn(`Google Play API 오류: ${String(err)}`);
      throw new BadRequestException('구글 결제 정보를 확인할 수 없습니다.');
    }

    // 0: 구매 완료, 1: 취소, 2: 대기
    if (purchase.purchaseState !== 0) {
      throw new BadRequestException('결제가 완료되지 않은 구매입니다.');
    }

    return {
      productId: purchase.productId ?? productId,
      // 주문 번호가 없으면(일부 테스트 구매) 구매 토큰을 거래 키로 쓴다.
      transactionKey: purchase.orderId || purchaseToken,
      environment: purchase.purchaseType === 0 ? 'Test' : 'Production',
    };
  }

  /**
   * 주문 환불 (구독/인앱 상품 공통). revoke=true 면 구독은 즉시 해지된다.
   * 3년이 지난 주문은 환불할 수 없다.
   */
  async refundOrder(orderId: string, revoke: boolean) {
    const publisher = this.init();
    try {
      await publisher.orders.refund({
        packageName: this.packageName,
        orderId,
        revoke,
      });
    } catch (err) {
      this.logger.warn(`구글 환불 실패: orderId=${orderId} ${String(err)}`);
      throw new BadRequestException(
        `구글 환불에 실패했습니다. Play Console 에서 직접 처리해주세요. (${orderId})`,
      );
    }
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
