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
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const banner_service_1 = require("./banner.service");
const create_banner_request_dto_1 = require("./dto/req/create-banner-request.dto");
const update_banner_request_dto_1 = require("./dto/req/update-banner-request.dto");
const query_find_all_banner_request_dto_1 = require("./dto/req/query-find-all-banner-request.dto");
const banner_response_dto_1 = require("./dto/res/banner-response.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const custom_api_file_request_decorator_1 = require("../../../shared/decorator/custom-api-file-request.decorator");
const response_dto_1 = require("../../../shared/dto/response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
let BannerController = class BannerController {
    constructor(bannerService) {
        this.bannerService = bannerService;
    }
    create(dto) {
        return this.bannerService.create(dto);
    }
    findAll(queries) {
        return this.bannerService.findAll(queries);
    }
    incrementImpression(id) {
        return this.bannerService.incrementImpression(+id);
    }
    incrementClick(id) {
        return this.bannerService.incrementClick(+id);
    }
    findOne(id) {
        return this.bannerService.findOne(+id);
    }
    update(id, dto) {
        return this.bannerService.update(+id, dto);
    }
    registerFiles(id, files) {
        return this.bannerService.registerFiles(+id, files);
    }
    registerThumbnail(id, file) {
        return this.bannerService.registerThumbnail(+id, file);
    }
    setThumbnail(id, imageId) {
        return this.bannerService.setThumbnail(+id, +imageId);
    }
    clearThumbnail(id) {
        return this.bannerService.clearThumbnail(+id);
    }
    removeFile(imageId) {
        return this.bannerService.removeFile(+imageId);
    }
    remove(id) {
        return this.bannerService.remove(+id);
    }
};
exports.BannerController = BannerController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 생성',
        description: '광고 배너를 생성한다. (name, diff, url?, active)',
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
        description: '광고 배너를 페이지네이션으로 조회한다. 검색어(name, diff) + active 필터 지원.',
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
        summary: '[PUBLIC] 배너 노출수 증가',
        description: '배너 노출수를 1 증가시킨다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)(':id/impression'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "incrementImpression", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 배너 조회수 증가',
        description: '배너 조회수를 1 증가시킨다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(banner_response_dto_1.BannerResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)(':id/click'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "incrementClick", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 광고 배너 단건 조회',
        description: '광고 배너 단건 상세를 조회한다.',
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
        description: '광고 배너를 수정한다.',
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
        description: '배너 고유키를 전달받아 여러 장의 이미지를 등록한다. 썸네일이 비어있다면 첫 번째 업로드 이미지를 자동으로 썸네일로 지정한다.',
    }),
    (0, custom_api_file_request_decorator_1.CustomApiFileRequest)({ isArray: true }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(':id/files'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 10, s3_utils_1.S3Utils.multerConfig('banner/'))),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "registerFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 업로드(1장)',
        description: '이미지 1장을 업로드하고 해당 이미지를 썸네일로 지정한다.',
    }),
    (0, custom_api_file_request_decorator_1.CustomApiFileRequest)(),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(':id/thumbnail'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image', s3_utils_1.S3Utils.multerConfig('banner/thumbnail/'))),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "registerThumbnail", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 지정(기존 이미지)',
        description: '이미 등록된 배너 이미지 중 하나를 썸네일로 지정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id/thumbnail/:imageId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "setThumbnail", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 해제',
        description: '배너의 썸네일 설정을 제거한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id/thumbnail/clear'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "clearThumbnail", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 이미지 삭제',
        description: '배너 이미지 고유키로 이미지를 삭제한다. (썸네일이면 썸네일도 해제)',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)('file/:imageId'),
    __param(0, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BannerController.prototype, "removeFile", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 광고 배너 삭제',
        description: '광고 배너 자체를 삭제한다.',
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