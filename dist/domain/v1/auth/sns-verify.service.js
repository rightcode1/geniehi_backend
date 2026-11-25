"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SnsVerifyService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SnsVerifyService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const sns_type_enum_1 = require("../../../shared/enum/sns-type.enum");
const APPLE_ISSUER = 'https://appleid.apple.com';
const APPLE_KEYS_URL = 'https://appleid.apple.com/auth/keys';
const APPLE_KEYS_TTL_MS = 60 * 60 * 1000;
let SnsVerifyService = SnsVerifyService_1 = class SnsVerifyService {
    constructor() {
        this.logger = new common_1.Logger(SnsVerifyService_1.name);
        this.appleKeys = [];
        this.appleKeysFetchedAt = 0;
    }
    supportsVerification(provider) {
        return (provider === sns_type_enum_1.SnsTypeEnum.NAVER ||
            provider === sns_type_enum_1.SnsTypeEnum.KAKAO ||
            provider === sns_type_enum_1.SnsTypeEnum.APPLE);
    }
    async assertSnsIdentity(provider, snsId, accessToken) {
        if (!provider || !this.supportsVerification(provider))
            return;
        if (!accessToken) {
            if (this.isTokenRequired(provider)) {
                throw new common_1.UnauthorizedException('SNS 인증 정보가 없습니다.');
            }
            this.logger.warn(`${provider} 토큰 없이 요청됨 (구버전 앱): ${snsId}`);
            return;
        }
        let verifiedId;
        switch (provider) {
            case sns_type_enum_1.SnsTypeEnum.NAVER:
                verifiedId = await this.fetchNaverId(accessToken);
                break;
            case sns_type_enum_1.SnsTypeEnum.KAKAO:
                verifiedId = await this.fetchKakaoId(accessToken);
                break;
            case sns_type_enum_1.SnsTypeEnum.APPLE:
                verifiedId = await this.verifyAppleIdToken(accessToken);
                break;
        }
        if (verifiedId !== snsId) {
            throw new common_1.UnauthorizedException('SNS 인증 정보가 일치하지 않습니다.');
        }
    }
    isTokenRequired(provider) {
        if (provider === sns_type_enum_1.SnsTypeEnum.NAVER || provider === sns_type_enum_1.SnsTypeEnum.APPLE) {
            return true;
        }
        if (provider === sns_type_enum_1.SnsTypeEnum.KAKAO) {
            return process.env.KAKAO_TOKEN_REQUIRED === 'true';
        }
        return false;
    }
    async fetchNaverId(accessToken) {
        const response = await this.request('https://openapi.naver.com/v1/nid/me', accessToken, '네이버');
        const data = (await response.json());
        const id = data.response?.id;
        if (data.resultcode !== '00' || !id) {
            throw new common_1.UnauthorizedException('SNS 인증이 만료되었거나 유효하지 않습니다.');
        }
        return id;
    }
    async fetchKakaoId(accessToken) {
        const response = await this.request('https://kapi.kakao.com/v1/user/access_token_info', accessToken, '카카오');
        const data = (await response.json());
        if (data.id == null) {
            throw new common_1.UnauthorizedException('SNS 인증이 만료되었거나 유효하지 않습니다.');
        }
        const expectedAppId = process.env.KAKAO_APP_ID;
        if (expectedAppId && String(data.app_id) !== expectedAppId) {
            throw new common_1.UnauthorizedException('다른 앱에서 발급된 SNS 토큰입니다.');
        }
        return String(data.id);
    }
    async verifyAppleIdToken(idToken) {
        const invalid = () => new common_1.UnauthorizedException('SNS 인증이 만료되었거나 유효하지 않습니다.');
        const parts = idToken.split('.');
        if (parts.length !== 3)
            throw invalid();
        const [encodedHeader, encodedPayload, encodedSignature] = parts;
        let header;
        let payload;
        try {
            header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString());
            payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString());
        }
        catch {
            throw invalid();
        }
        if (header.alg !== 'RS256' || !header.kid)
            throw invalid();
        const jwk = await this.findAppleKey(header.kid);
        if (!jwk)
            throw invalid();
        const isValidSignature = (0, crypto_1.verify)('RSA-SHA256', Buffer.from(`${encodedHeader}.${encodedPayload}`), (0, crypto_1.createPublicKey)({ key: jwk, format: 'jwk' }), Buffer.from(encodedSignature, 'base64url'));
        if (!isValidSignature)
            throw invalid();
        if (payload.iss !== APPLE_ISSUER)
            throw invalid();
        const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
        const allowedAudiences = (process.env.APPLE_BUNDLE_ID ?? 'com.jikhalsi.jikhalsi')
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
        if (!audiences.some((aud) => aud && allowedAudiences.includes(aud))) {
            throw new common_1.UnauthorizedException('다른 앱에서 발급된 SNS 토큰입니다.');
        }
        if (!payload.exp || payload.exp * 1000 < Date.now() - 60 * 1000) {
            throw invalid();
        }
        if (!payload.sub)
            throw invalid();
        return payload.sub;
    }
    async findAppleKey(kid) {
        const isFresh = Date.now() - this.appleKeysFetchedAt < APPLE_KEYS_TTL_MS;
        let key = isFresh ? this.appleKeys.find((k) => k.kid === kid) : undefined;
        if (!key) {
            await this.fetchAppleKeys();
            key = this.appleKeys.find((k) => k.kid === kid);
        }
        return key;
    }
    async fetchAppleKeys() {
        let response;
        try {
            response = await fetch(APPLE_KEYS_URL, {
                signal: AbortSignal.timeout(5000),
            });
        }
        catch (err) {
            this.logger.error(`Apple 공개키 조회 실패: ${err}`);
            throw new common_1.BadGatewayException('Apple 인증 서버에 연결할 수 없습니다.');
        }
        if (!response.ok) {
            this.logger.error(`Apple 공개키 조회 실패: HTTP ${response.status}`);
            throw new common_1.BadGatewayException('Apple 인증 서버 응답이 올바르지 않습니다.');
        }
        const data = (await response.json());
        this.appleKeys = data.keys ?? [];
        this.appleKeysFetchedAt = Date.now();
    }
    async request(url, accessToken, name) {
        let response;
        try {
            response = await fetch(url, {
                headers: { Authorization: `Bearer ${accessToken}` },
                signal: AbortSignal.timeout(5000),
            });
        }
        catch (err) {
            this.logger.error(`${name} 토큰 조회 실패: ${err}`);
            throw new common_1.BadGatewayException(`${name} 인증 서버에 연결할 수 없습니다.`);
        }
        if (response.status === 400 ||
            response.status === 401 ||
            response.status === 403) {
            throw new common_1.UnauthorizedException('SNS 인증이 만료되었거나 유효하지 않습니다.');
        }
        if (!response.ok) {
            this.logger.error(`${name} 토큰 조회 실패: HTTP ${response.status}`);
            throw new common_1.BadGatewayException(`${name} 인증 서버 응답이 올바르지 않습니다.`);
        }
        return response;
    }
};
exports.SnsVerifyService = SnsVerifyService;
exports.SnsVerifyService = SnsVerifyService = SnsVerifyService_1 = __decorate([
    (0, common_1.Injectable)()
], SnsVerifyService);
//# sourceMappingURL=sns-verify.service.js.map