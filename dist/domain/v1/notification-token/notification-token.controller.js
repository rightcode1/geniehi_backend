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
exports.NotificationTokenController = void 0;
const common_1 = require("@nestjs/common");
const notification_token_service_1 = require("./notification-token.service");
const create_notification_token_request_dto_1 = require("./dto/req/create-notification-token-request.dto");
const swagger_1 = require("@nestjs/swagger");
const notification_token_response_dto_1 = require("./dto/res/notification-token-response.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
let NotificationTokenController = class NotificationTokenController {
    constructor(notificationTokenService) {
        this.notificationTokenService = notificationTokenService;
    }
    create(request, requestDto) {
        return this.notificationTokenService.create(requestDto, request.user);
    }
    findAll(request) {
        return this.notificationTokenService.findAll(request.user);
    }
    remove(token) {
        return this.notificationTokenService.remove(token);
    }
};
exports.NotificationTokenController = NotificationTokenController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 알림 토큰 등록',
        description: '알림 토큰을 등록한다.\n\n비로그인 유저도 등록 가능하며, 앱 실행 즉시 호출하여 해당 기기에 대한 알림 토큰을 등록한다.\n\n로그인 시에도 호출한다. 이 경우, 기존에 등록된 토큰이 있을 경우 기존 토큰에 userId 를 업데이트한다.\n\n만일, 로그아웃을 수행할 경우, DELETE API 를 통해 토큰을 직접 제거해주어야한다.\n\n회원탈퇴의 경우, 서버에서 해당하는 유저의 토큰을 데이터베이스에서 물리적으로 삭제한다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(notification_token_response_dto_1.NotificationTokenResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_notification_token_request_dto_1.CreateNotificationTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationTokenController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 토큰 조회',
        description: '토큰을 조회한다. 로그인된 유저만 조회할 수 있다.\n\n다중 기기에 로그인되어있을 경우가 존재하므로 토큰 조회 시 배열로 반환한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notification_token_response_dto_1.NotificationTokenResponseDto, true),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], NotificationTokenController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 토큰 제거',
        description: '토큰을 제거한다.\n\n쿼리파라미터로 토큰을 전달받아 해당하는 토큰을 제거한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notification_token_response_dto_1.NotificationTokenResponseDto),
    (0, common_1.Delete)(''),
    __param(0, (0, common_1.Query)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NotificationTokenController.prototype, "remove", null);
exports.NotificationTokenController = NotificationTokenController = __decorate([
    (0, swagger_1.ApiTags)('NotificationToken - FCM 알림 토큰'),
    (0, common_1.Controller)('notification-token'),
    __metadata("design:paramtypes", [notification_token_service_1.NotificationTokenService])
], NotificationTokenController);
//# sourceMappingURL=notification-token.controller.js.map