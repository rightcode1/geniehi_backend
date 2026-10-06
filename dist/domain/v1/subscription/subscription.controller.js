"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const response_dto_1 = require("../../../shared/dto/response.dto");
const role_enum_1 = require("../../../shared/enum/role.enum");
const subscription_service_1 = require("./subscription.service");
const verify_subscription_request_dto_1 = require("./dto/req/verify-subscription-request.dto");
const subscription_response_dto_1 = require("./dto/res/subscription-response.dto");
const apple_notification_request_dto_1 = require("./dto/req/apple-notification-request.dto");
const google_notification_request_dto_1 = require("./dto/req/google-notification-request.dto");
let SubscriptionController = class SubscriptionController {
    constructor(subscriptionService) {
        this.subscriptionService = subscriptionService;
    }
    findMine(request) {
        return this.subscriptionService.findMine(request.user);
    }
    verify(request, requestDto) {
        return this.subscriptionService.verify(request.user, requestDto);
    }
    appleNotification(requestDto) {
        return this.subscriptionService.handleAppleNotification(requestDto.signedPayload);
    }
    googleNotification(requestDto, token) {
        return this.subscriptionService.handleGoogleNotification(requestDto, token);
    }
};
exports.SubscriptionController = SubscriptionController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[BUSINESS] 내 구독 조회',
        description: '로그인한 업체 회원의 구독 상태를 조회한다. isActive 가 true 이면 구독 혜택을 이용할 수 있다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(subscription_response_dto_1.SubscriptionResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionController.prototype, "findMine", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[BUSINESS] 인앱 구독 결제 검증',
        description: '앱에서 결제(또는 복원)한 구독을 애플/구글 서버에서 검증하고 로그인한 유저에게 연결한다.\n\n앱은 이 요청이 성공한 뒤 completePurchase 를 호출해야 한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(subscription_response_dto_1.SubscriptionResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('verify'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, verify_subscription_request_dto_1.VerifySubscriptionRequestDto]),
    __metadata("design:returntype", void 0)
], SubscriptionController.prototype, "verify", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] App Store Server Notifications V2 수신',
        description: 'App Store Connect 에 등록하는 서버 알림 URL. 갱신/해지/환불 등을 반영한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('notifications/apple'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [apple_notification_request_dto_1.AppleNotificationRequestDto]),
    __metadata("design:returntype", void 0)
], SubscriptionController.prototype, "appleNotification", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] Google Play 실시간 개발자 알림 수신 (Pub/Sub 푸시)',
        description: 'Pub/Sub 푸시 구독의 엔드포인트로 등록한다. URL 에 ?token=GOOGLE_RTDN_TOKEN 을 붙여야 한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('notifications/google'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Query)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [google_notification_request_dto_1.GoogleNotificationRequestDto, String]),
    __metadata("design:returntype", void 0)
], SubscriptionController.prototype, "googleNotification", null);
exports.SubscriptionController = SubscriptionController = __decorate([
    (0, swagger_1.ApiTags)('Subscription - 인앱 정기 구독'),
    (0, common_1.Controller)('subscription'),
    __metadata("design:paramtypes", [subscription_service_1.SubscriptionService])
], SubscriptionController);
//# sourceMappingURL=subscription.controller.js.map