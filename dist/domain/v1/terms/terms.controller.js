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
exports.TermsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const terms_service_1 = require("./terms.service");
const update_terms_request_dto_1 = require("./dto/req/update-terms-request.dto");
const terms_response_dto_1 = require("./dto/res/terms-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
let TermsController = class TermsController {
    constructor(termsService) {
        this.termsService = termsService;
    }
    get() {
        return this.termsService.get();
    }
    async page(res) {
        const html = await this.termsService.getPageHtml();
        res.type('html').send(html);
    }
    update(dto) {
        return this.termsService.update(dto);
    }
};
exports.TermsController = TermsController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 이용약관 조회',
        description: '이용약관 내용을 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(terms_response_dto_1.TermsResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TermsController.prototype, "get", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 이용약관 웹페이지',
        description: '이용약관을 브라우저에서 볼 수 있는 HTML 페이지로 반환한다.',
    }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('page'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TermsController.prototype, "page", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 이용약관 수정',
        description: '이용약관 내용을 수정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(terms_response_dto_1.TermsResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_terms_request_dto_1.UpdateTermsRequestDto]),
    __metadata("design:returntype", void 0)
], TermsController.prototype, "update", null);
exports.TermsController = TermsController = __decorate([
    (0, swagger_1.ApiTags)('Terms - 이용약관'),
    (0, common_1.Controller)('terms'),
    __metadata("design:paramtypes", [terms_service_1.TermsService])
], TermsController);
//# sourceMappingURL=terms.controller.js.map