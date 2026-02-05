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
exports.InquiryController = void 0;
const common_1 = require("@nestjs/common");
const inquiry_service_1 = require("./inquiry.service");
const create_inquiry_request_dto_1 = require("./dto/req/create-inquiry-request.dto");
const update_inquiry_request_dto_1 = require("./dto/req/update-inquiry-request.dto");
const swagger_1 = require("@nestjs/swagger");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const inquiry_response_dto_1 = require("./dto/res/inquiry-response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_find_all_inquiry_request_dto_1 = require("./dto/req/query-find-all-inquiry-request.dto");
let InquiryController = class InquiryController {
    constructor(inquiryService) {
        this.inquiryService = inquiryService;
    }
    create(requestDto) {
        return this.inquiryService.create(requestDto);
    }
    findAll(queries) {
        return this.inquiryService.findAll(queries);
    }
    findOne(id) {
        return this.inquiryService.findOne(+id);
    }
    update(id, requestDto) {
        return this.inquiryService.update(+id, requestDto);
    }
    remove(id) {
        return this.inquiryService.remove(+id);
    }
};
exports.InquiryController = InquiryController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '문의 등록',
        description: '문의를 등록합니다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(inquiry_response_dto_1.InquiryResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_inquiry_request_dto_1.CreateInquiryRequestDto]),
    __metadata("design:returntype", void 0)
], InquiryController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '문의 전체 조회',
        description: '문의 전체 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(inquiry_response_dto_1.InquiryResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_inquiry_request_dto_1.QueryFindAllInquiryRequestDto]),
    __metadata("design:returntype", void 0)
], InquiryController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '문의 단건 조회',
        description: '문의 단건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(inquiry_response_dto_1.InquiryResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InquiryController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 문의 수정',
        description: '문의 수정한다',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(inquiry_response_dto_1.InquiryResponseDto),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_inquiry_request_dto_1.UpdateInquiryRequestDto]),
    __metadata("design:returntype", void 0)
], InquiryController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '문의 삭제',
        description: '문의를 삭제한다. ',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(inquiry_response_dto_1.InquiryResponseDto),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InquiryController.prototype, "remove", null);
exports.InquiryController = InquiryController = __decorate([
    (0, swagger_1.ApiTags)('Inquiry - 문의 정보'),
    (0, common_1.Controller)('inquiry'),
    __metadata("design:paramtypes", [inquiry_service_1.InquiryService])
], InquiryController);
//# sourceMappingURL=inquiry.controller.js.map