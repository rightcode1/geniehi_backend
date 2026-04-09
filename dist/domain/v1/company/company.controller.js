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
exports.CompanyController = void 0;
const common_1 = require("@nestjs/common");
const company_service_1 = require("./company.service");
const create_company_request_dto_1 = require("./dto/req/create-company-request.dto");
const update_company_request_dto_1 = require("./dto/req/update-company-request.dto");
const swagger_1 = require("@nestjs/swagger");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const company_response_dto_1 = require("./dto/res/company-response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_find_all_company_request_dto_1 = require("./dto/req/query-find-all-company-request.dto");
const query_company_nearby_request_dto_1 = require("./dto/req/query-company-nearby-request.dto");
const query_company_stat_request_dto_1 = require("./dto/req/query-company-stat-request.dto");
const company_stat_response_dto_1 = require("./dto/res/company-stat-response.dto");
const custom_api_file_request_decorator_1 = require("../../../shared/decorator/custom-api-file-request.decorator");
const response_dto_1 = require("../../../shared/dto/response.dto");
const platform_express_1 = require("@nestjs/platform-express");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
const update_company_image_order_request_dto_1 = require("./dto/req/update-company-image-order-request.dto");
const common_image_response_dto_1 = require("../../../shared/dto/common-image-response.dto");
let CompanyController = class CompanyController {
    constructor(companyService) {
        this.companyService = companyService;
    }
    create(requestDto) {
        return this.companyService.create(requestDto);
    }
    findAll(queries) {
        return this.companyService.findAll(queries);
    }
    findNearby(queries) {
        return this.companyService.findNearby(queries);
    }
    getStats(id, queries) {
        return this.companyService.getStats(+id, queries.startDate, queries.endDate);
    }
    findOne(id) {
        return this.companyService.findOne(+id);
    }
    update(id, requestDto) {
        return this.companyService.update(+id, requestDto);
    }
    async registerFiles(files, companyId) {
        return this.companyService.registerFiles(companyId, files);
    }
    async updateFileOrders(id, requestDto) {
        return this.companyService.updateFileOrders(+id, requestDto.imageIds);
    }
    async removeFiles(id) {
        return this.companyService.removeFile(+id);
    }
    remove(id) {
        return this.companyService.remove(+id);
    }
};
exports.CompanyController = CompanyController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 업체 등록',
        description: '업체를 등록한다. 관리자만 등록할 수 있다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(company_response_dto_1.CompanyResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_company_request_dto_1.CreateCompanyRequestDto]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 업체 전체 조회',
        description: '업체를 전체 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_response_dto_1.CompanyResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_company_request_dto_1.QueryFindAllCompanyRequestDto]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 주변 업체 조회',
        description: '위도/경도와 반경 기준으로 주변 업체를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_response_dto_1.CompanyResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('nearby'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_company_nearby_request_dto_1.QueryCompanyNearbyRequestDto]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "findNearby", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 업체 통계 조회',
        description: '기간별 업체 노출/클릭 통계를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_stat_response_dto_1.CompanyStatResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id/stats'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, query_company_stat_request_dto_1.QueryCompanyStatRequestDto]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "getStats", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 업체 단건 조회',
        description: '업체를 단건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_response_dto_1.CompanyResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 업체 수정',
        description: '업체를 수정한다. 관리자만 수정가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_response_dto_1.CompanyResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_company_request_dto_1.UpdateCompanyRequestDto]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 업체 이미지 등록 (최대 10장)',
        description: '업체 고유키를 전달받아 해당 내역에 대한 이미지를 등록한다.\n\n배열로 전달받아 여러 장의 이미지를 등록할 수 있다.',
    }),
    (0, custom_api_file_request_decorator_1.CustomApiFileRequest)({ isArray: true }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(common_image_response_dto_1.CommonImageResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)('files'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 10, s3_utils_1.S3Utils.multerConfig('company/'))),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Number]),
    __metadata("design:returntype", Promise)
], CompanyController.prototype, "registerFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 업체 이미지 순서 변경',
        description: '업체 이미지 노출 순서를 변경한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id/files/order'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_company_image_order_request_dto_1.UpdateCompanyImageOrderRequestDto]),
    __metadata("design:returntype", Promise)
], CompanyController.prototype, "updateFileOrders", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 업체 이미지 삭제',
        description: '업체 이미지 고유키를 전달받아 해당하는 이미지를 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)('file/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CompanyController.prototype, "removeFiles", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 업체 삭제',
        description: '업체를 삭제한다. 관리자만 삭제 가능하다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(company_response_dto_1.CompanyResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CompanyController.prototype, "remove", null);
exports.CompanyController = CompanyController = __decorate([
    (0, swagger_1.ApiTags)('Company - 업체'),
    (0, common_1.Controller)('company'),
    __metadata("design:paramtypes", [company_service_1.CompanyService])
], CompanyController);
//# sourceMappingURL=company.controller.js.map