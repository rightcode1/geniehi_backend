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
exports.AreaController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const area_service_1 = require("./area.service");
const create_area_request_dto_1 = require("./dto/req/create-area-request.dto");
const update_area_request_dto_1 = require("./dto/req/update-area-request.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const area_response_dto_1 = require("./dto/res/area-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const query_area_request_dto_1 = require("./dto/req/query-area-request.dto");
const query_area_near_request_dto_1 = require("./dto/req/query-area-near-request.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
let AreaController = class AreaController {
    constructor(areaService) {
        this.areaService = areaService;
    }
    create(requestDto) {
        return this.areaService.create(requestDto);
    }
    findAll(queries) {
        return this.areaService.findAll(queries);
    }
    findNearby(queries) {
        return this.areaService.findNearby(queries);
    }
    importSgisDong() {
        return this.areaService.importSgisDong();
    }
    removeWithoutDong() {
        return this.areaService.removeWithoutDong();
    }
    findOne(id) {
        return this.areaService.findOne(+id);
    }
    update(id, requestDto) {
        return this.areaService.update(+id, requestDto);
    }
    remove(id) {
        return this.areaService.remove(+id);
    }
};
exports.AreaController = AreaController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER] 지역 등록',
        description: '지역을 등록한다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(area_response_dto_1.AreaResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_area_request_dto_1.CreateAreaRequestDto]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER] 지역 리스트',
        description: '지역 리스트를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(area_response_dto_1.AreaResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_area_request_dto_1.QueryAreaRequestDto]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 가까운 지역 리스트',
        description: '위도/경도 기준으로 가까운 지역 리스트를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(area_response_dto_1.AreaResponseDto, true),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('nearby'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_area_near_request_dto_1.QueryAreaNearRequestDto]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "findNearby", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] SGIS 동 중심좌표 반영',
        description: 'sgis_* 원천 테이블을 사용해 area 테이블에 동 중심좌표를 반영한다.',
    }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)('import-sgis-dong'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "importSgisDong", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[PUBLIC] 동 없는 지역 삭제',
        description: 'area 테이블에서 dong이 비어있는 데이터를 삭제한다.',
    }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Delete)('without-dong'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "removeWithoutDong", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER] 지역 상세보기',
        description: '지역 상세보기를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(area_response_dto_1.AreaResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER] 지역 변경',
        description: '지역 정보를 수정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(area_response_dto_1.AreaResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_area_request_dto_1.UpdateAreaRequestDto]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[USER] 지역 삭제',
        description: '지역을 삭제한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(area_response_dto_1.AreaResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.USER),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AreaController.prototype, "remove", null);
exports.AreaController = AreaController = __decorate([
    (0, swagger_1.ApiTags)('Area - 지역'),
    (0, common_1.Controller)('area'),
    __metadata("design:paramtypes", [area_service_1.AreaService])
], AreaController);
//# sourceMappingURL=area.controller.js.map