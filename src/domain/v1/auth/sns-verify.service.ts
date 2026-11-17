import {
  BadGatewayException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { createPublicKey, verify as verifySignature, JsonWebKey } from 'crypto';
import { SnsTypeEnum } from '../../../shared/enum/sns-type.enum';

type NaverMeResponse = {
  resultcode?: string;
  message?: string;
  response?: { id?: string };
};

type KakaoTokenInfoResponse = {
  id?: number;
  app_id?: number;
  expires_in?: number;
};

type AppleJwk = JsonWebKey & { kid?: string; alg?: string };

type AppleIdTokenPayload = {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  sub?: string;
};

const APPLE_ISSUER = 'https://appleid.apple.com';
const APPLE_KEYS_URL = 'https://appleid.apple.com/auth/keys';
/** Apple 공개키 캐시 유지 시간 (키 교체 시에는 kid 미스로 즉시 재조회한다) */
const APPLE_KEYS_TTL_MS = 60 * 60 * 1000;

/**
 * SNS 액세스 토큰을 해당 SNS 서버에 직접 조회하여,
 * 요청자가 실제로 그 SNS 계정의 소유자인지 검증한다.
 *
 * - NAVER: 항상 토큰이 필요하다.
 * - KAKAO: 토큰이 전달되면 항상 검증한다. 토큰이 없는 요청(구버전 앱)은
 *   KAKAO_TOKEN_REQUIRED=true 일 때만 거절한다. (강제 업데이트 이후 true 로 전환)
 * - APPLE: 항상 토큰이 필요하다. 앱이 보낸 identityToken(JWT)을 Apple 공개키로 검증한다.
 */
@Injectable()
export class SnsVerifyService {
  private readonly logger = new Logger(SnsVerifyService.name);

  private appleKeys: AppleJwk[] = [];
  private appleKeysFetchedAt = 0;

  /** 토큰 검증을 지원하는 SNS 인지 여부 */
  supportsVerification(provider?: SnsTypeEnum | null): boolean {
    return (
      provider === SnsTypeEnum.NAVER ||
      provider === SnsTypeEnum.KAKAO ||
      provider === SnsTypeEnum.APPLE
    );
  }

  /**
   * 전달받은 SNS 고유 id(접두어 없는 값)가 액세스 토큰의 소유자와 일치하는지 검증한다.
   * 일치하지 않거나, 필수인데 토큰이 없으면 401 예외를 반환한다.
   */
  async assertSnsIdentity(
    provider: SnsTypeEnum | undefined | null,
    snsId: string,
    accessToken?: string,
  ): Promise<void> {
    if (!provider || !this.supportsVerification(provider)) return;

    if (!accessToken) {
      if (this.isTokenRequired(provider)) {
        throw new UnauthorizedException('SNS 인증 정보가 없습니다.');
      }
      this.logger.warn(`${provider} 토큰 없이 요청됨 (구버전 앱): ${snsId}`);
      return;
    }

    let verifiedId: string;
    switch (provider) {
      case SnsTypeEnum.NAVER:
        verifiedId = await this.fetchNaverId(accessToken);
        break;
      case SnsTypeEnum.KAKAO:
        verifiedId = await this.fetchKakaoId(accessToken);
        break;
      case SnsTypeEnum.APPLE:
        verifiedId = await this.verifyAppleIdToken(accessToken);
        break;
    }

    if (verifiedId !== snsId) {
      throw new UnauthorizedException('SNS 인증 정보가 일치하지 않습니다.');
    }
  }

  private isTokenRequired(provider: SnsTypeEnum): boolean {
    if (provider === SnsTypeEnum.NAVER || provider === SnsTypeEnum.APPLE) {
      return true;
    }
    if (provider === SnsTypeEnum.KAKAO) {
      return process.env.KAKAO_TOKEN_REQUIRED === 'true';
    }
    return false;
  }

  /** 네이버 회원 프로필 조회 API 로 액세스 토큰 소유자의 id 를 가져온다. */
  private async fetchNaverId(accessToken: string): Promise<string> {
    const response = await this.request(
      'https://openapi.naver.com/v1/nid/me',
      accessToken,
      '네이버',
    );

    const data = (await response.json()) as NaverMeResponse;
    const id = data.response?.id;

    if (data.resultcode !== '00' || !id) {
      throw new UnauthorizedException(
        'SNS 인증이 만료되었거나 유효하지 않습니다.',
      );
    }

    return id;
  }

  /**
   * 카카오 토큰 정보 조회 API 로 액세스 토큰 소유자의 회원번호를 가져온다.
   * KAKAO_APP_ID 가 설정된 경우, 우리 앱에서 발급된 토큰인지도 확인한다.
   */
  private async fetchKakaoId(accessToken: string): Promise<string> {
    const response = await this.request(
      'https://kapi.kakao.com/v1/user/access_token_info',
      accessToken,
      '카카오',
    );

    const data = (await response.json()) as KakaoTokenInfoResponse;

    if (data.id == null) {
      throw new UnauthorizedException(
        'SNS 인증이 만료되었거나 유효하지 않습니다.',
      );
    }

    const expectedAppId = process.env.KAKAO_APP_ID;
    if (expectedAppId && String(data.app_id) !== expectedAppId) {
      throw new UnauthorizedException('다른 앱에서 발급된 SNS 토큰입니다.');
    }

    return String(data.id);
  }

  /**
   * Apple identityToken(JWT) 을 검증하고, 토큰 소유자의 Apple 사용자 id(sub)를 반환한다.
   * - 서명: Apple 공개키(JWKS, RS256)
   * - iss: https://appleid.apple.com
   * - aud: 우리 앱 번들 ID (APPLE_BUNDLE_ID, 쉼표로 여러 개 지정 가능)
   * - exp: 만료되지 않았을 것 (identityToken 유효기간은 약 10분)
   */
  private async verifyAppleIdToken(idToken: string): Promise<string> {
    const invalid = () =>
      new UnauthorizedException('SNS 인증이 만료되었거나 유효하지 않습니다.');

    const parts = idToken.split('.');
    if (parts.length !== 3) throw invalid();
    const [encodedHeader, encodedPayload, encodedSignature] = parts;

    let header: { kid?: string; alg?: string };
    let payload: AppleIdTokenPayload;
    try {
      header = JSON.parse(
        Buffer.from(encodedHeader, 'base64url').toString(),
      ) as typeof header;
      payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString(),
      ) as AppleIdTokenPayload;
    } catch {
      throw invalid();
    }
    if (header.alg !== 'RS256' || !header.kid) throw invalid();

    const jwk = await this.findAppleKey(header.kid);
    if (!jwk) throw invalid();

    const isValidSignature = verifySignature(
      'RSA-SHA256',
      Buffer.from(`${encodedHeader}.${encodedPayload}`),
      createPublicKey({ key: jwk, format: 'jwk' }),
      Buffer.from(encodedSignature, 'base64url'),
    );
    if (!isValidSignature) throw invalid();

    if (payload.iss !== APPLE_ISSUER) throw invalid();

    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    const allowedAudiences = (
      process.env.APPLE_BUNDLE_ID ?? 'com.jikhalsi.jikhalsi'
    )
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    if (!audiences.some((aud) => aud && allowedAudiences.includes(aud))) {
      throw new UnauthorizedException('다른 앱에서 발급된 SNS 토큰입니다.');
    }

    // 서버 시계 오차를 감안해 60초 여유를 둔다.
    if (!payload.exp || payload.exp * 1000 < Date.now() - 60 * 1000) {
      throw invalid();
    }

    if (!payload.sub) throw invalid();
    return payload.sub;
  }

  /** kid 에 해당하는 Apple 공개키를 찾는다. 캐시에 없으면 (키 교체 대비) 다시 받아온다. */
  private async findAppleKey(kid: string): Promise<AppleJwk | undefined> {
    const isFresh = Date.now() - this.appleKeysFetchedAt < APPLE_KEYS_TTL_MS;
    let key = isFresh ? this.appleKeys.find((k) => k.kid === kid) : undefined;
    if (!key) {
      await this.fetchAppleKeys();
      key = this.appleKeys.find((k) => k.kid === kid);
    }
    return key;
  }

  private async fetchAppleKeys(): Promise<void> {
    let response: Response;
    try {
      response = await fetch(APPLE_KEYS_URL, {
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      this.logger.error(`Apple 공개키 조회 실패: ${err}`);
      throw new BadGatewayException('Apple 인증 서버에 연결할 수 없습니다.');
    }
    if (!response.ok) {
      this.logger.error(`Apple 공개키 조회 실패: HTTP ${response.status}`);
      throw new BadGatewayException(
        'Apple 인증 서버 응답이 올바르지 않습니다.',
      );
    }
    const data = (await response.json()) as { keys?: AppleJwk[] };
    this.appleKeys = data.keys ?? [];
    this.appleKeysFetchedAt = Date.now();
  }

  /** Bearer 토큰으로 SNS API 를 호출하고, 실패 응답을 예외로 변환한다. */
  private async request(
    url: string,
    accessToken: string,
    name: string,
  ): Promise<Response> {
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      this.logger.error(`${name} 토큰 조회 실패: ${err}`);
      throw new BadGatewayException(`${name} 인증 서버에 연결할 수 없습니다.`);
    }

    // 만료되었거나 잘못된 토큰
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403
    ) {
      throw new UnauthorizedException(
        'SNS 인증이 만료되었거나 유효하지 않습니다.',
      );
    }

    if (!response.ok) {
      this.logger.error(`${name} 토큰 조회 실패: HTTP ${response.status}`);
      throw new BadGatewayException(
        `${name} 인증 서버 응답이 올바르지 않습니다.`,
      );
    }

    return response;
  }
}
