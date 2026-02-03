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
exports.NotificationLogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const notification_log_service_1 = require("./notification-log.service");
const query_notification_log_request_dto_1 = require("./dto/req/query-notification-log-request.dto");
const notification_log_response_dto_1 = require("./dto/res/notification-log-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
let NotificationLogController = class NotificationLogController {
    constructor(notificationLogService) {
        this.notificationLogService = notificationLogService;
    }
    findAll(queries) {
        return this.notificationLogService.findAll(queries);
    }
};
exports.NotificationLogController = NotificationLogController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 푸시 알림 로그 리스트',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notification_log_response_dto_1.NotificationLogResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)('list'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_notification_log_request_dto_1.QueryNotificationLogRequestDto]),
    __metadata("design:returntype", void 0)
], NotificationLogController.prototype, "findAll", null);
exports.NotificationLogController = NotificationLogController = __decorate([
    (0, swagger_1.ApiTags)('NotificationLog - 푸시 알림 로그'),
    (0, common_1.Controller)('notificationLog'),
    __metadata("design:paramtypes", [notification_log_service_1.NotificationLogService])
], NotificationLogController);
//# sourceMappingURL=notification-log.controller.js.map