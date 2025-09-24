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
exports.BannerController = void 0;
const common_1 = require("@nestjs/common");
const banner_service_1 = require("./banner.service");
const create_banner_request_dto_1 = require("./dto/req/create-banner-request.dto");
const update_banner_request_dto_1 = require("./dto/req/update-banner-request.dto");
const swagger_1 = require("@nestjs/swagger");
const banner_response_dto_1 = require("./dto/res/banner-response.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_find_all_banner_request_dto_1 = require("./dto/req/query-find-all-banner-request.dto");
const custom_api_file_request_decorator_1 = require("../../../shared/decorator/custom-api-file-request.decorator");
const response_dto_1 = require("../../../shared/dto/response.dto");
const platform_express_1 = require("@nestjs/platform-express");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
let BannerController = class BannerController {
    constructor(bannerService) {
        this.bannerService = bannerService;
    }
    create(requestDto) {
        return this.bannerService.create(requestDto);
    }
    findAll(queries) {
        return this.bannerService.findAll(queries);
    }
    findOne(id) {
        return this.bannerService.findOne(+id);
    }
    update(id, requestDto) {
        return this.bannerService.update(+id, requestDto);
    }
    async registerFiles(files, bannerId) {
        return this.bannerService.registerFiles(bannerId, files);
    }
    async removeFiles(id) {
        return this.bannerService.removeFile(+id);
    }
    remove(id) {
        return this.bannerService.remove(+id);
    }
};
exports.BannerController = BannerController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 생성',
        description: '광고 배너를 생성한다. 관리자 및 업체만 등록 가능하다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_banner_request_dto_1.CreateBannerRequestDto]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 광고 배너 전체 조회',
        description: '광고 배너를 전체 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_banner_request_dto_1.QueryFindAllBannerRequestDto]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 광고 배너 단건 조회',
        description: '광고 배너를 단건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 수정',
        description: '광고 배너를 수정한다. 관리자 및 업체만 수정 가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_banner_request_dto_1.UpdateBannerRequestDto]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 이미지 등록 (최대 10장)',
        description: '배너 고유키를 전달받아 해당 배너의 이미지를 등록한다.\n\n배열로 전달받아 여러 장의 이미지를 등록할 수 있다.',
    }),
    (0, custom_api_file_request_decorator_1.CustomApiFileRequest)({ isArray: true }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)('files'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 10, s3_utils_1.S3Utils.multerConfig('banner/'))),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Query)('bannerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Number]),
    __metadata("design:returntype", Promise)
], BannerController.prototype, "registerFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 이미지 삭제',
        description: '배너 이미지 고유키를 전달받아 해당 이미지를 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)('file/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BannerController.prototype, "removeFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 삭제',
        description: '광고 배너를 삭제한다. 관리자 및 업체만 삭제 가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "remove", null);
exports.BannerController = BannerController = __decorate([
    (0, swagger_1.ApiTags)('Banner - 광고 배너'),
    (0, common_1.Controller)('banner'),
    __metadata("design:paramtypes", [banner_service_1.BannerService])
], BannerController);
//# sourceMappingURL=banner.controller.js.map