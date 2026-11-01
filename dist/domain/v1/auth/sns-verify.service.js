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
const sns_type_enum_1 = require("../../../shared/enum/sns-type.enum");
let SnsVerifyService = SnsVerifyService_1 = class SnsVerifyService {
    constructor() {
        this.logger = new common_1.Logger(SnsVerifyService_1.name);
    }
    supportsVerification(provider) {
        return provider === sns_type_enum_1.SnsTypeEnum.NAVER || provider === sns_type_enum_1.SnsTypeEnum.KAKAO;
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
        const verifiedId = provider === sns_type_enum_1.SnsTypeEnum.NAVER
            ? await this.fetchNaverId(accessToken)
            : await this.fetchKakaoId(accessToken);
        if (verifiedId !== snsId) {
            throw new common_1.UnauthorizedException('SNS 인증 정보가 일치하지 않습니다.');
        }
    }
    isTokenRequired(provider) {
        if (provider === sns_type_enum_1.SnsTypeEnum.NAVER)
            return true;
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