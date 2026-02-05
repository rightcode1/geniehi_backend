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
exports.NoticeController = void 0;
const common_1 = require("@nestjs/common");
const notice_service_1 = require("./notice.service");
const create_notice_request_dto_1 = require("./dto/req/create-notice-request.dto");
const update_notice_request_dto_1 = require("./dto/req/update-notice-request.dto");
const swagger_1 = require("@nestjs/swagger");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const notice_response_dto_1 = require("./dto/res/notice-response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_notice_request_dto_1 = require("./dto/req/query-notice-request.dto");
let NoticeController = class NoticeController {
    constructor(noticeService) {
        this.noticeService = noticeService;
    }
    create(requestDto) {
        return this.noticeService.create(requestDto);
    }
    findAll(queries) {
        return this.noticeService.findAll(queries);
    }
    findOne(id) {
        return this.noticeService.findOne(+id);
    }
    update(id, requestDto) {
        return this.noticeService.update(+id, requestDto);
    }
    remove(id) {
        return this.noticeService.remove(+id);
    }
};
exports.NoticeController = NoticeController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 공지 등록',
        description: '공지사항을 등록한다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(notice_response_dto_1.NoticeResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_notice_request_dto_1.CreateNoticeRequestDto]),
    __metadata("design:returntype", void 0)
], NoticeController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN, USER] 공지 전체 조회' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notice_response_dto_1.NoticeResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_notice_request_dto_1.QueryNoticeRequestDto]),
    __metadata("design:returntype", void 0)
], NoticeController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN, USER] 공지 단건 조회' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notice_response_dto_1.NoticeResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NoticeController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 공지 수정' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notice_response_dto_1.NoticeResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_notice_request_dto_1.UpdateNoticeRequestDto]),
    __metadata("design:returntype", void 0)
], NoticeController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 공지 삭제' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(notice_response_dto_1.NoticeResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NoticeController.prototype, "remove", null);
exports.NoticeController = NoticeController = __decorate([
    (0, swagger_1.ApiTags)('Notice - 공지사항'),
    (0, common_1.Controller)('notice'),
    __metadata("design:paramtypes", [notice_service_1.NoticeService])
], NoticeController);
//# sourceMappingURL=notice.controller.js.map