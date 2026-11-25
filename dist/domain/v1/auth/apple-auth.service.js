"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var AppleAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppleAuthService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path = __importStar(require("path"));
const APPLE_AUTH_URL = 'https://appleid.apple.com';
let AppleAuthService = AppleAuthService_1 = class AppleAuthService {
    constructor() {
        this.logger = new common_1.Logger(AppleAuthService_1.name);
    }
    async exchangeAuthorizationCode(code) {
        try {
            const response = await this.post('/auth/token', {
                code,
                grant_type: 'authorization_code',
            });
            if (!response.ok) {
                this.logger.warn(`Apple authorizationCode 교환 실패: HTTP ${response.status} ${await response.text()}`);
                return null;
            }
            const data = (await response.json());
            return data.refresh_token ?? null;
        }
        catch (err) {
            this.logger.error(`Apple authorizationCode 교환 실패: ${err}`);
            return null;
        }
    }
    async revokeRefreshToken(refreshToken) {
        try {
            const response = await this.post('/auth/revoke', {
                token: refreshToken,
                token_type_hint: 'refresh_token',
            });
            if (!response.ok) {
                this.logger.warn(`Apple 토큰 revoke 실패: HTTP ${response.status} ${await response.text()}`);
                return false;
            }
            return true;
        }
        catch (err) {
            this.logger.error(`Apple 토큰 revoke 실패: ${err}`);
            return false;
        }
    }
    get clientId() {
        return (process.env.APPLE_BUNDLE_ID ?? 'com.jikhalsi.jikhalsi')
            .split(',')[0]
            .trim();
    }
    post(endpoint, params) {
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
    createClientSecret() {
        const teamId = process.env.APPLE_TEAM_ID;
        const keyId = process.env.APPLE_KEY_ID;
        if (!teamId || !keyId) {
            throw new Error('APPLE_TEAM_ID / APPLE_KEY_ID 가 설정되어 있지 않습니다.');
        }
        const now = Math.floor(Date.now() / 1000);
        const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
        const unsigned = `${encode({ alg: 'ES256', kid: keyId })}.${encode({
            iss: teamId,
            iat: now,
            exp: now + 5 * 60,
            aud: APPLE_AUTH_URL,
            sub: this.clientId,
        })}`;
        const signature = (0, crypto_1.sign)('SHA256', Buffer.from(unsigned), {
            key: this.loadPrivateKey(),
            dsaEncoding: 'ieee-p1363',
        });
        return `${unsigned}.${signature.toString('base64url')}`;
    }
    loadPrivateKey() {
        if (this.privateKey)
            return this.privateKey;
        const keyPath = process.env.APPLE_PRIVATE_KEY_PATH;
        if (!keyPath) {
            throw new Error('APPLE_PRIVATE_KEY_PATH 가 설정되어 있지 않습니다.');
        }
        this.privateKey = (0, crypto_1.createPrivateKey)((0, fs_1.readFileSync)(path.resolve(process.cwd(), keyPath)));
        return this.privateKey;
    }
};
exports.AppleAuthService = AppleAuthService;
exports.AppleAuthService = AppleAuthService = AppleAuthService_1 = __decorate([
    (0, common_1.Injectable)()
], AppleAuthService);
//# sourceMappingURL=apple-auth.service.js.map