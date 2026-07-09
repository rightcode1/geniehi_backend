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
exports.DiscountController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const discount_service_1 = require("./discount.service");
const create_discount_request_dto_1 = require("./dto/req/create-discount-request.dto");
const update_discount_request_dto_1 = require("./dto/req/update-discount-request.dto");
const discount_response_dto_1 = require("./dto/res/discount-response.dto");
const discount_impression_request_dto_1 = require("./dto/req/discount-impression-request.dto");
const query_find_all_discount_request_dto_1 = require("./dto/req/query-find-all-discount-request.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const response_dto_1 = require("../../../shared/dto/response.dto");
const custom_api_file_request_decorator_1 = require("../../../shared/decorator/custom-api-file-request.decorator");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
let DiscountController = class DiscountController {
    constructor(discountService) {
        this.discountService = discountService;
    }
    extractUserId(user) {
        const raw = user?.id ?? user?.userId ?? user?.sub;
        const n = raw !== undefined ? Number(raw) : undefined;
        return Number.isFinite(n) ? n : undefined;
    }
    create(requestDto) {
        return this.discountService.create(requestDto);
    }
    incrementImpression(dto) {
        return this.discountService.incrementImpressionBulk(dto.discountIds);
    }
    incrementClick(id) {
        return this.discountService.incrementClick(+id);
    }
    findAll(queries, user) {
        const userId = this.extractUserId(user);
        console.log('[DISCOUNT][LIST] userId=', user?.id);
        return this.discountService.findAll(queries, userId, user?.role);
    }
    findOne(id, user) {
        const userId = this.extractUserId(user);
        return this.discountService.findOne(+id, userId, user?.role);
    }
    update(id, requestDto) {
        return this.discountService.update(+id, requestDto);
    }
    async registerFiles(files, discountId) {
        return this.discountService.registerFiles(discountId, files);
    }
    async removeFiles(id) {
        return this.discountService.removeFile(+id);
    }
    remove(id) {
        return this.discountService.remove(+id);
    }
    toggleBookmark(id, user) {
        console.log('[DISCOUNT][BMK] userId=', user?.id, 'discountId=', id);
        const userId = this.extractUserId(user);
        if (!userId)
            throw new common_1.UnauthorizedException('토큰에 사용자 ID가 없습니다.');
        return this.discountService.toggleBookmark(userId, +id);
    }
    findMyBookmarks(queries, user) {
        const userId = this.extractUserId(user);
        if (!userId)
            throw new common_1.UnauthorizedException('토큰에 사용자 ID가 없습니다.');
        return this.discountService.findMyBookmarks(userId, queries);
    }
};
exports.DiscountController = DiscountController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 할인 정보 생성',
        description: '할인 정보를 생성한다. 관리자 및 업체만 등록 가능하다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(discount_response_dto_1.DiscountResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_discount_request_dto_1.CreateDiscountRequestDto]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 할인 노출수 증가',
        description: '노출된 할인 리스트의 노출수를 1 증가시킨다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)('impression'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [discount_impression_request_dto_1.DiscountImpressionRequestDto]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "incrementImpression", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 할인 클릭수 증가',
        description: '할인 클릭수를 1 증가시킨다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)(':id/click'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "incrementClick", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 할인 정보 전체 조회',
        description: '할인 정보를 전체 조회한다. (로그인 상태라면 isBookmarked/bookmarkCount가 포함됩니다)',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(discount_response_dto_1.DiscountResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, auth_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_discount_request_dto_1.QueryFindAllDiscountRequestDto, Object]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 할인 정보 단건 조회',
        description: '할인 정보를 단건 조회한다. (로그인 상태라면 isBookmarked/bookmarkCount가 포함됩니다)',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(discount_response_dto_1.DiscountResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, auth_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 할인 정보 수정',
        description: '할인 정보를 수정한다. 관리자 및 업체만 수정 가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(discount_response_dto_1.DiscountResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_discount_request_dto_1.UpdateDiscountRequestDto]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 할인 정보 이미지 등록 (최대 10장)',
        description: '할인 정보 고유키를 전달받아 해당 내역에 대한 이미지를 등록한다. 배열로 여러 장 등록 가능.',
    }),
    (0, custom_api_file_request_decorator_1.CustomApiFileRequest)({ isArray: true }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)('files'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 10, s3_utils_1.S3Utils.multerConfig('discount/'))),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Query)('discountId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Number]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "registerFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 할인 정보 이미지 삭제',
        description: '할인 정보 이미지 고유키를 전달받아 해당하는 이미지를 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)('file/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "removeFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 할인 정보 삭제',
        description: '할인 정보를 삭제한다. 관리자 및 업체만 삭제 가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(discount_response_dto_1.DiscountResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "remove", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[USER|BUSINESS] 할인 찜 토글' }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(':id/bookmark'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, auth_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "toggleBookmark", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[USER|BUSINESS] 내가 찜한 할인 리스트' }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Get)('bookmarks/me'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, auth_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_discount_request_dto_1.QueryFindAllDiscountRequestDto, Object]),
    __metadata("design:returntype", void 0)
], DiscountController.prototype, "findMyBookmarks", null);
exports.DiscountController = DiscountController = __decorate([
    (0, swagger_1.ApiTags)('Discount - 할인 정보'),
    (0, common_1.Controller)('discount'),
    __metadata("design:paramtypes", [discount_service_1.DiscountService])
], DiscountController);
//# sourceMappingURL=discount.controller.js.map