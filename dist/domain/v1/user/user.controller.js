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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const user_service_1 = require("./user.service");
const swagger_1 = require("@nestjs/swagger");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const info_user_response_dto_1 = require("./dto/res/info-user-response.dto");
const query_user_request_dto_1 = require("./dto/req/query-user-request.dto");
const role_enum_1 = require("../../../shared/enum/role.enum");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const firebase_admin_service_1 = require("../../../shared/lib/firebase-admin/firebase-admin.service");
const user_admin_update_request_dto_1 = require("./dto/req/user-admin-update-request.dto");
const query_user_info_request_dto_1 = require("./dto/req/query-user-info-request.dto");
let UserController = class UserController {
    constructor(userService, firebaseAdminService) {
        this.userService = userService;
        this.firebaseAdminService = firebaseAdminService;
    }
    async info(request, queries) {
        return this.userService.info(request, queries);
    }
    async fetchAll(queries) {
        return this.userService.findAll(queries);
    }
    async adminUpdate(id, requestDto) {
        return this.userService.adminUpdate(id, requestDto);
    }
};
exports.UserController = UserController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER, ADMIN] 유저 정보 조회',
        description: '유저 정보를 조회한다.\n\n일반 회원일 경우, 본인의 정보를 반환한다.\n\n관리자일 경우, userId 쿼리파라미터를 통해 해당하는 유저의 정보를 조회할 수 있다. 만일, 권한이 일반 유저인 경우 userId 를 조회하려고 시도할 경우 400 예외를 반환한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(info_user_response_dto_1.InfoUserResponseDto),
    (0, common_1.Get)('info'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, query_user_info_request_dto_1.QueryUserInfoRequestDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "info", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 유저 전체 조회',
        description: '유저를 전체 조회한다. 관리자만 열람할 수 있다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(info_user_response_dto_1.InfoUserResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)('all'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_user_request_dto_1.QueryUserRequestDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "fetchAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 유저 정보 수정',
        description: '관리자가 유저 정보를 수정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(info_user_response_dto_1.InfoUserResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)('admin'),
    __param(0, (0, common_1.Query)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, user_admin_update_request_dto_1.UserAdminUpdateRequestDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "adminUpdate", null);
exports.UserController = UserController = __decorate([
    (0, swagger_1.ApiTags)('User - 유저'),
    (0, common_1.Controller)('user'),
    __metadata("design:paramtypes", [user_service_1.UserService,
        firebase_admin_service_1.FirebaseAdminService])
], UserController);
//# sourceMappingURL=user.controller.js.map