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
exports.PointController = void 0;
const common_1 = require("@nestjs/common");
const point_service_1 = require("./point.service");
const create_point_request_dto_1 = require("./dto/req/create-point-request.dto");
const update_point_request_dto_1 = require("./dto/req/update-point-request.dto");
const swagger_1 = require("@nestjs/swagger");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const point_response_dto_1 = require("./dto/res/point-response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_find_all_point_request_dto_1 = require("./dto/req/query-find-all-point-request.dto");
let PointController = class PointController {
    constructor(pointService) {
        this.pointService = pointService;
    }
    create(requestDto) {
        return this.pointService.create(requestDto);
    }
    findAll(queries) {
        return this.pointService.findAll(queries);
    }
    findOne(id) {
        return this.pointService.findOne(+id);
    }
    update(id, requestDto) {
        return this.pointService.update(+id, requestDto);
    }
    remove(id) {
        return this.pointService.remove(+id);
    }
};
exports.PointController = PointController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '포인트 등록',
        description: '포인트를 등록합니다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(point_response_dto_1.PointResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_point_request_dto_1.CreatePointRequestDto]),
    __metadata("design:returntype", void 0)
], PointController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '포인트 전체 조회',
        description: '포인트 전체 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(point_response_dto_1.PointResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_find_all_point_request_dto_1.QueryFindAllPointRequestDto]),
    __metadata("design:returntype", void 0)
], PointController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '포인트 단건 조회',
        description: '포인트 단건 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(point_response_dto_1.PointResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PointController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 포인트 수정',
        description: '포인트 수정한다',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(point_response_dto_1.PointResponseDto),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_point_request_dto_1.UpdatePointRequestDto]),
    __metadata("design:returntype", void 0)
], PointController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '포인트 삭제',
        description: '포인트를 삭제한다. ',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(point_response_dto_1.PointResponseDto),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PointController.prototype, "remove", null);
exports.PointController = PointController = __decorate([
    (0, swagger_1.ApiTags)('Point - 포인트'),
    (0, common_1.Controller)('point'),
    __metadata("design:paramtypes", [point_service_1.PointService])
], PointController);
//# sourceMappingURL=point.controller.js.map