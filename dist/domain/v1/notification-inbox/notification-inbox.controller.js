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
exports.NotificationInboxController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const notification_inbox_service_1 = require("./notification-inbox.service");
const notification_inbox_token_request_dto_1 = require("./dto/req/notification-inbox-token-request.dto");
const notification_inbox_response_dto_1 = require("./dto/res/notification-inbox-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
let NotificationInboxController = class NotificationInboxController {
    constructor(inboxService) {
        this.inboxService = inboxService;
    }
    findAll(query) {
        return this.inboxService.findAll(query.token);
    }
    unreadCount(query) {
        return this.inboxService.unreadCount(query.token);
    }
    readAll(query) {
        return this.inboxService.readAll(query.token);
    }
    clear(query) {
        return this.inboxService.clear(query.token);
    }
    remove(id, query) {
        return this.inboxService.remove(query.token, id);
    }
};
exports.NotificationInboxController = NotificationInboxController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 알림 목록',
        description: '이 기기(FCM 토큰)로 받은 알림을 최신순으로 최대 100건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notification_inbox_response_dto_1.NotificationInboxResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notification_inbox_token_request_dto_1.NotificationInboxTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationInboxController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[NONE] 읽지 않은 알림 수' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notification_inbox_response_dto_1.NotificationInboxUnreadCountResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('unread-count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notification_inbox_token_request_dto_1.NotificationInboxTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationInboxController.prototype, "unreadCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[NONE] 전체 읽음 처리' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)('read-all'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notification_inbox_token_request_dto_1.NotificationInboxTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationInboxController.prototype, "readAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[NONE] 알림 전체 삭제' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Delete)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notification_inbox_token_request_dto_1.NotificationInboxTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationInboxController.prototype, "clear", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[NONE] 알림 1건 삭제' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, notification_inbox_token_request_dto_1.NotificationInboxTokenRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationInboxController.prototype, "remove", null);
exports.NotificationInboxController = NotificationInboxController = __decorate([
    (0, swagger_1.ApiTags)('NotificationInbox - 알림함'),
    (0, common_1.Controller)('notification-inbox'),
    __metadata("design:paramtypes", [notification_inbox_service_1.NotificationInboxService])
], NotificationInboxController);
//# sourceMappingURL=notification-inbox.controller.js.map