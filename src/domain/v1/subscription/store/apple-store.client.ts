import * as fs from 'fs';
import * as path from 'path';
import {
  APIException,
  AppStoreServerAPIClient,
  AutoRenewStatus,
  Environment,
  JWSTransactionDecodedPayload,
  ResponseBodyV2DecodedPayload,
  SignedDataVerifier,
  Status,
  Type,
} from '@apple/app-store-server-library';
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

/** App Store Server API: 해당 환경에 거래가 없음 */
const TRANSACTION_ID_NOT_FOUND = 4040010;

const ROOT_CA_DIR = path.resolve(process.cwd(), 'secure/apple-root-ca');

/**
 * App Store Server API 클라이언트
 *
 * 필요한 환경 변수
 * - APPLE_IAP_ISSUER_ID   : App Store Connect > 사용자 및 액세스 > 통합 > 인앱 구입 키의 Issuer ID
 * - APPLE_IAP_KEY_ID      : 인앱 구입 키 ID
 * - APPLE_IAP_PRIVATE_KEY_PATH : 인앱 구입 키(.p8) 파일 경로
 * - APPLE_BUNDLE_ID       : 앱 번들 ID
 * - APPLE_APP_ID          : 앱 Apple ID (숫자, 운영 환경 서명 검증에 필요)
 */
@Injectable()
export class AppleStoreClient {
  private readonly logger = new Logger(AppleStoreClient.name);
  private clients?: Map<Environment, AppStoreServerAPIClient>;
  private verifiers?: Map<Environment, SignedDataVerifier>;

  private get bundleId() {
    return process.env.APPLE_BUNDLE_ID ?? '';
  }

  private init() {
    if (this.clients && this.verifiers) {
      return { clients: this.clients, verifiers: this.verifiers };
    }

    const issuerId = process.env.APPLE_IAP_ISSUER_ID;
    const keyId = process.env.APPLE_IAP_KEY_ID;
    const keyPath = process.env.APPLE_IAP_PRIVATE_KEY_PATH;
    const appAppleId = Number(process.env.APPLE_APP_ID);

    if (!issuerId || !keyId || !keyPath || !this.bundleId || !appAppleId) {
      throw new ServiceUnavailableException(
        '애플 인앱결제 설정이 되어있지 않습니다.',
      );
    }

    const signingKey = fs.readFileSync(
      path.resolve(process.cwd(), keyPath),
      'utf8',
    );
    const rootCertificates = fs
      .readdirSync(ROOT_CA_DIR)
      .filter((file) => file.endsWith('.cer'))
      .map((file) => fs.readFileSync(path.join(ROOT_CA_DIR, file)));

    const environments = [Environment.PRODUCTION, Environment.SANDBOX];
    this.clients = new Map(
      environments.map((env) => [
        env,
        new AppStoreServerAPIClient(
          signingKey,
          keyId,
          issuerId,
          this.bundleId,
          env,
        ),
      ]),
    );
    this.verifiers = new Map(
      environments.map((env) => [
        env,
        new SignedDataVerifier(
          rootCertificates,
          true,
          env,
          this.bundleId,
          appAppleId,
        ),
      ]),
    );

    return { clients: this.clients, verifiers: this.verifiers };
  }

  /**
   * 거래 id 로 구독 상태를 조회한다.
   * 운영 환경에 거래가 없으면 샌드박스(TestFlight/샌드박스 계정)에서 다시 조회한다.
   */
  async getSubscriptionState(
    transactionId: string,
  ): Promise<StoreSubscriptionState> {
    const { clients } = this.init();

    for (const env of [Environment.PRODUCTION, Environment.SANDBOX]) {
      try {
        return await this.getSubscriptionStateIn(
          env,
          clients.get(env)!,
          transactionId,
        );
      } catch (err) {
        if (
          env === Environment.PRODUCTION &&
          err instanceof APIException &&
          err.apiError === TRANSACTION_ID_NOT_FOUND
        ) {
          continue;
        }
        if (err instanceof APIException) {
          this.logger.warn(
            `App Store API 오류: env=${env} status=${err.httpStatusCode} apiError=${err.apiError} ${err.errorMessage}`,
          );
          throw new BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
        }
        throw err;
      }
    }

    throw new BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
  }

  /**
   * 소모성 인앱 상품 거래를 확인한다. (반경 쿠폰)
   * 운영 환경에 거래가 없으면 샌드박스에서 다시 조회한다.
   */
  async getProductPurchase(
    transactionId: string,
  ): Promise<StoreProductPurchase> {
    const { clients, verifiers } = this.init();

    for (const env of [Environment.PRODUCTION, Environment.SANDBOX]) {
      try {
        const { signedTransactionInfo } = await clients
          .get(env)!
          .getTransactionInfo(transactionId);
        if (!signedTransactionInfo) {
          throw new BadRequestException('애플 거래 정보가 없습니다.');
        }
        const transaction = await verifiers
          .get(env)!
          .verifyAndDecodeTransaction(signedTransactionInfo);

        if (transaction.type !== Type.CONSUMABLE) {
          throw new BadRequestException('소모성 상품 거래가 아닙니다.');
        }
        if (transaction.revocationDate) {
          throw new BadRequestException('환불되었거나 취소된 거래입니다.');
        }
        if (!transaction.productId || !transaction.transactionId) {
          throw new BadRequestException('애플 거래 정보가 올바르지 않습니다.');
        }

        return {
          productId: transaction.productId,
          transactionKey: transaction.transactionId,
          environment: String(transaction.environment ?? env),
        };
      } catch (err) {
        if (
          env === Environment.PRODUCTION &&
          err instanceof APIException &&
          err.apiError === TRANSACTION_ID_NOT_FOUND
        ) {
          continue;
        }
        if (err instanceof APIException) {
          this.logger.warn(
            `App Store API 오류: env=${env} status=${err.httpStatusCode} apiError=${err.apiError} ${err.errorMessage}`,
          );
          throw new BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
        }
        throw err;
      }
    }

    throw new BadRequestException('애플 결제 정보를 확인할 수 없습니다.');
  }

  private async getSubscriptionStateIn(
    env: Environment,
    client: AppStoreServerAPIClient,
    transactionId: string,
  ): Promise<StoreSubscriptionState> {
    const verifier = this.verifiers!.get(env)!;

    // 1) 거래 정보 조회 및 서명 검증
    const { signedTransactionInfo } =
      await client.getTransactionInfo(transactionId);
    if (!signedTransactionInfo) {
      throw new BadRequestException('애플 거래 정보가 없습니다.');
    }
    const transaction = await verifier.verifyAndDecodeTransaction(
      signedTransactionInfo,
    );
    const originalTransactionId = transaction.originalTransactionId;
    if (!originalTransactionId) {
      throw new BadRequestException('구독 거래가 아닙니다.');
    }

    // 2) 해당 구독의 최신 상태 조회
    const statusResponse = await client.getAllSubscriptionStatuses(
      originalTransactionId,
    );
    const lastTransaction = statusResponse.data
      ?.flatMap((group) => group.lastTransactions ?? [])
      .find((item) => item.originalTransactionId === originalTransactionId);

    const latest: JWSTransactionDecodedPayload =
      lastTransaction?.signedTransactionInfo
        ? await verifier.verifyAndDecodeTransaction(
            lastTransaction.signedTransactionInfo,
          )
        : transaction;
    const renewal = lastTransaction?.signedRenewalInfo
      ? await verifier.verifyAndDecodeRenewalInfo(
          lastTransaction.signedRenewalInfo,
        )
      : undefined;

    const autoRenewing = renewal?.autoRenewStatus === AutoRenewStatus.ON;

    return {
      platform: SubscriptionPlatformEnum.IOS,
      storeKey: originalTransactionId,
      productId: latest.productId ?? transaction.productId ?? '',
      latestTransactionId: latest.transactionId,
      status: this.toStatus(lastTransaction?.status, latest, autoRenewing),
      expiresAt: latest.expiresDate ? new Date(latest.expiresDate) : undefined,
      autoRenewing,
      environment: String(latest.environment ?? env),
    };
  }

  private toStatus(
    status: Status | number | undefined,
    latest: JWSTransactionDecodedPayload,
    autoRenewing: boolean,
  ): SubscriptionStatusEnum {
    if (latest.revocationDate) return SubscriptionStatusEnum.REVOKED;

    switch (status) {
      case Status.ACTIVE:
        return autoRenewing
          ? SubscriptionStatusEnum.ACTIVE
          : SubscriptionStatusEnum.CANCELED;
      case Status.BILLING_GRACE_PERIOD:
        return SubscriptionStatusEnum.GRACE;
      case Status.BILLING_RETRY:
        return SubscriptionStatusEnum.ON_HOLD;
      case Status.REVOKED:
        return SubscriptionStatusEnum.REVOKED;
      case Status.EXPIRED:
        return SubscriptionStatusEnum.EXPIRED;
      default:
        // 상태 조회 결과가 없으면 만료일로 판단한다.
        return latest.expiresDate && latest.expiresDate > Date.now()
          ? SubscriptionStatusEnum.ACTIVE
          : SubscriptionStatusEnum.EXPIRED;
    }
  }

  /**
   * App Store Server Notifications V2 의 signedPayload 를 검증/디코딩하고,
   * 알림에 포함된 거래 id 를 반환한다. (테스트 알림 등 거래가 없으면 undefined)
   */
  async decodeNotification(signedPayload: string): Promise<{
    notification: ResponseBodyV2DecodedPayload;
    transactionId?: string;
    /** 소모성 상품(반경 쿠폰) 거래 여부 */
    isConsumable: boolean;
  }> {
    const { verifiers } = this.init();

    for (const env of [Environment.PRODUCTION, Environment.SANDBOX]) {
      try {
        const verifier = verifiers.get(env)!;
        const notification =
          await verifier.verifyAndDecodeNotification(signedPayload);
        const signedTransactionInfo = notification.data?.signedTransactionInfo;
        const transaction = signedTransactionInfo
          ? await verifier.verifyAndDecodeTransaction(signedTransactionInfo)
          : undefined;
        return {
          notification,
          transactionId: transaction?.transactionId,
          isConsumable: transaction?.type === Type.CONSUMABLE,
        };
      } catch (err) {
        if (env === Environment.SANDBOX) {
          this.logger.warn(`애플 알림 검증 실패: ${String(err)}`);
          throw new BadRequestException('유효하지 않은 알림입니다.');
        }
      }
    }

    throw new BadRequestException('유효하지 않은 알림입니다.');
  }
}
