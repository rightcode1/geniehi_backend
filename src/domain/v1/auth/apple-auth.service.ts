import { Injectable, Logger } from '@nestjs/common';
import { createPrivateKey, KeyObject, sign } from 'crypto';
import { readFileSync } from 'fs';
import * as path from 'path';

const APPLE_AUTH_URL = 'https://appleid.apple.com';

/**
 * Sign in with Apple 서버 API.
 *
 * Apple 로그인 회원이 탈퇴하면 Apple 토큰을 revoke 해야 한다. (App Store 심사 가이드라인 5.1.1(v))
 * 1) 가입/로그인 시 앱이 보낸 authorizationCode 를 refresh token 으로 교환하여 보관하고,
 * 2) 탈퇴 시 그 refresh token 을 revoke 한다.
 *
 * 필요한 환경변수
 * - APPLE_TEAM_ID          : 개발자 팀 ID
 * - APPLE_BUNDLE_ID        : 앱 번들 ID (client_id). 쉼표로 여러 개면 첫 번째 값을 사용한다.
 * - APPLE_KEY_ID           : Sign in with Apple 키 ID
 * - APPLE_PRIVATE_KEY_PATH : Sign in with Apple 키(.p8) 파일 경로
 */
@Injectable()
export class AppleAuthService {
  private readonly logger = new Logger(AppleAuthService.name);
  private privateKey?: KeyObject;

  /** authorizationCode 를 refresh token 으로 교환한다. 실패 시 null 을 반환한다. */
  async exchangeAuthorizationCode(code: string): Promise<string | null> {
    try {
      const response = await this.post('/auth/token', {
        code,
        grant_type: 'authorization_code',
      });
      if (!response.ok) {
        this.logger.warn(
          `Apple authorizationCode 교환 실패: HTTP ${response.status} ${await response.text()}`,
        );
        return null;
      }
      const data = (await response.json()) as { refresh_token?: string };
      return data.refresh_token ?? null;
    } catch (err) {
      this.logger.error(`Apple authorizationCode 교환 실패: ${err}`);
      return null;
    }
  }

  /** refresh token 을 revoke 하여 앱과 Apple 계정의 연결을 해제한다. 실패해도 예외를 던지지 않는다. */
  async revokeRefreshToken(refreshToken: string): Promise<boolean> {
    try {
      const response = await this.post('/auth/revoke', {
        token: refreshToken,
        token_type_hint: 'refresh_token',
      });
      if (!response.ok) {
        this.logger.warn(
          `Apple 토큰 revoke 실패: HTTP ${response.status} ${await response.text()}`,
        );
        return false;
      }
      return true;
    } catch (err) {
      this.logger.error(`Apple 토큰 revoke 실패: ${err}`);
      return false;
    }
  }

  private get clientId(): string {
    return (process.env.APPLE_BUNDLE_ID ?? 'com.jikhalsi.jikhalsi')
      .split(',')[0]
      .trim();
  }

  private post(endpoint: string, params: Record<string, string>) {
    return fetch(`${APPLE_AUTH_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.createClientSecret(),
        ...params,
      }),
      signal: AbortSignal.timeout(5000),
    });
  }

  /** Apple API 호출용 client_secret (ES256 으로 서명한 JWT, 5분 유효) 을 생성한다. */
  private createClientSecret(): string {
    const teamId = process.env.APPLE_TEAM_ID;
    const keyId = process.env.APPLE_KEY_ID;
    if (!teamId || !keyId) {
      throw new Error(
        'APPLE_TEAM_ID / APPLE_KEY_ID 가 설정되어 있지 않습니다.',
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const encode = (value: object) =>
      Buffer.from(JSON.stringify(value)).toString('base64url');
    const unsigned = `${encode({ alg: 'ES256', kid: keyId })}.${encode({
      iss: teamId,
      iat: now,
      exp: now + 5 * 60,
      aud: APPLE_AUTH_URL,
      sub: this.clientId,
    })}`;

    const signature = sign('SHA256', Buffer.from(unsigned), {
      key: this.loadPrivateKey(),
      dsaEncoding: 'ieee-p1363', // JWT(ES256) 서명 형식
    });

    return `${unsigned}.${signature.toString('base64url')}`;
  }

  private loadPrivateKey(): KeyObject {
    if (this.privateKey) return this.privateKey;

    const keyPath = process.env.APPLE_PRIVATE_KEY_PATH;
    if (!keyPath) {
      throw new Error('APPLE_PRIVATE_KEY_PATH 가 설정되어 있지 않습니다.');
    }
    this.privateKey = createPrivateKey(
      readFileSync(path.resolve(process.cwd(), keyPath)),
    );
    return this.privateKey;
  }
}
