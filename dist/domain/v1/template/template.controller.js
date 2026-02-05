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
exports.TemplateController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_template_request_dto_1 = require("./dto/req/create-template-request.dto");
const update_template_request_dto_1 = require("./dto/req/update-template-request.dto");
const query_find_all_template_request_dto_1 = require("./dto/req/query-find-all-template-request.dto");
const template_response_dto_1 = require("./dto/res/template-response.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const response_dto_1 = require("../../../shared/dto/response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const template_service_1 = require("./template.service");
let TemplateController = class TemplateController {
    constructor(templateService) {
        this.templateService = templateService;
    }
    create(dto) {
        return this.templateService.create(dto);
    }
    findAll(queries) {
        return this.templateService.findAll(queries);
    }
    findOne(id) {
        return this.templateService.findOne(+id);
    }
    update(id, dto) {
        return this.templateService.update(+id, dto);
    }
    remove(id) {
        return this.templateService.remove(+id);
    }
};
exports.TemplateController = TemplateController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 템플릿 생성',
        description: '여러 할인(Discount)을 묶는 템플릿을 생성한다. (title, diff, latitude, longitude, distance, active, priority)',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(template_response_dto_1.TemplateResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_template_request_dto_1.CreateTemplateRequestDto]),
    __metadata("design:returntype", void 0)
], TemplateController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 템플릿 전체 조회',
        description: '템플릿을 페이지네이션으로 조회한다. 검색/필터(예: title, diff, active) 지원.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(template_response_dto_1.TemplateResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_template_request_dto_1.QueryFindAllTemplateRequestDto]),
    __metadata("design:returntype", void 0)
], TemplateController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 템플릿 단건 조회',
        description: '템플릿 상세를 조회한다. 연결된 할인(discounts) 리스트도 함께 반환된다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(template_response_dto_1.TemplateResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TemplateController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 템플릿 수정',
        description: '템플릿 정보를 수정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(template_response_dto_1.TemplateResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_template_request_dto_1.UpdateTemplateRequestDto]),
    __metadata("design:returntype", void 0)
], TemplateController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, BUSINESS] 템플릿 삭제',
        description: '템플릿을 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN, role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TemplateController.prototype, "remove", null);
exports.TemplateController = TemplateController = __decorate([
    (0, swagger_1.ApiTags)('Template - 템플릿'),
    (0, common_1.Controller)('template'),
    __metadata("design:paramtypes", [template_service_1.TemplateService])
], TemplateController);
//# sourceMappingURL=template.controller.js.map