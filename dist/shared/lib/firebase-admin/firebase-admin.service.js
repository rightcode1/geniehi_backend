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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseAdminService = void 0;
const common_1 = require("@nestjs/common");
const admin = __importStar(require("firebase-admin"));
const common_utils_1 = require("../../utils/common.utils");
let FirebaseAdminService = class FirebaseAdminService {
    async appPush(message, registrationTokens, data, title) {
        try {
            let chunks;
            let successCount = 0;
            let failureCount = 0;
            const errorCodes = [];
            if (registrationTokens.length > 100) {
                chunks = (0, common_utils_1.chunk)(100, registrationTokens);
            }
            if (chunks?.length > 0) {
                for (const tokens of chunks) {
                    const res = await this.appPush(message, tokens, data, title);
                    successCount += res.successCount;
                    failureCount += res.failureCount;
                    errorCodes.push(...res.errorCodes);
                }
            }
            else {
                const msg = {
                    notification: {
                        ...(title ? { title } : {}),
                        body: message,
                    },
                    tokens: registrationTokens,
                    apns: {
                        payload: {
                            aps: {
                                sound: 'default',
                            },
                        },
                    },
                };
                if (data) {
                    msg.data = {
                        ...data,
                    };
                }
                console.log(msg);
                const response = await admin.messaging().sendEachForMulticast(msg);
                console.log(response);
                successCount = response.successCount;
                failureCount = response.failureCount;
                response.responses.forEach((r) => {
                    if (!r.success && r.error) {
                        const code = r.error.code ?? 'unknown';
                        errorCodes.push(code);
                        console.error('FCM send error:', code, r.error?.message);
                    }
                });
            }
            return { successCount, failureCount, errorCodes };
        }
        catch (e) {
            console.error(e);
            return { successCount: 0, failureCount: registrationTokens.length, errorCodes: ['exception'] };
        }
    }
};
exports.FirebaseAdminService = FirebaseAdminService;
exports.FirebaseAdminService = FirebaseAdminService = __decorate([
    (0, common_1.Injectable)()
], FirebaseAdminService);
//# sourceMappingURL=firebase-admin.service.js.map