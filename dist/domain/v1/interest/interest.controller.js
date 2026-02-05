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
exports.InterestController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const interest_service_1 = require("./interest.service");
const create_interest_request_dto_1 = require("./dto/req/create-interest-request.dto");
const update_interest_request_dto_1 = require("./dto/req/update-interest-request.dto");
const update_interest_choice_request_dto_1 = require("./dto/req/update-interest-choice-request.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const interest_response_dto_1 = require("./dto/res/interest-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_find_all_interest_request_dto_1 = require("./dto/req/query-find-all-interest-request.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
let InterestController = class InterestController {
    constructor(interestService) {
        this.interestService = interestService;
    }
    create(req, requestDto) {
        const userId = req.user?.sub;
        return this.interestService.create(userId, requestDto);
    }
    findAll(queries) {
        return this.interestService.findAll(queries);
    }
    findOne(id) {
        return this.interestService.findOne(+id);
    }
    updateChoiceByToken(id, token, requestDto) {
        return this.interestService.updateChoiceByToken(+id, token, requestDto);
    }
    update(id, requestDto) {
        return this.interestService.update(+id, requestDto);
    }
    removeByToken(id, token) {
        return this.interestService.removeByToken(+id, token);
    }
    remove(id) {
        return this.interestService.remove(+id);
    }
};
exports.InterestController = InterestController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '관심 등록',
        description: '비회원/회원 모두 관심 카테고리와 지역을 등록합니다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(interest_response_dto_1.InterestResponseDto),
    (0, common_1.Post)(),
    (0, auth_decorator_1.AuthPublic)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_interest_request_dto_1.CreateInterestRequestDto]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '관심 전체 조회',
        description: '관심 전체 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_interest_request_dto_1.QueryFindAllInterestRequestDto]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '관심 단건 조회',
        description: '관심 단건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '관심 대표 변경(토큰)',
        description: '토큰으로 대표 여부를 변경한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)(':id/choice'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('token')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_interest_choice_request_dto_1.UpdateInterestChoiceRequestDto]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "updateChoiceByToken", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 관심 수정',
        description: '관심을 수정한다',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_interest_request_dto_1.UpdateInterestRequestDto]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '관심 삭제(토큰)',
        description: '대표 관심이 아닌 경우 토큰으로 관심을 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "removeByToken", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 관심 삭제',
        description: '관심을 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(interest_response_dto_1.InterestResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Delete)(':id/admin'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InterestController.prototype, "remove", null);
exports.InterestController = InterestController = __decorate([
    (0, swagger_1.ApiTags)('Interest - 관심 정보'),
    (0, common_1.Controller)('interest'),
    __metadata("design:paramtypes", [interest_service_1.InterestService])
], InterestController);
//# sourceMappingURL=interest.controller.js.map