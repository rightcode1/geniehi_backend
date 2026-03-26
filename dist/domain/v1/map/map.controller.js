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
exports.MapController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const map_service_1 = require("./map.service");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const geocode_response_dto_1 = require("./dto/res/geocode-response.dto");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
let MapController = class MapController {
    constructor(mapService) {
        this.mapService = mapService;
    }
    geocode(query) {
        return this.mapService.geocode(query);
    }
};
exports.MapController = MapController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 주소 지오코드',
        description: '텍스트 주소를 좌표로 변환한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(geocode_response_dto_1.GeocodeResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('geocode'),
    __param(0, (0, common_1.Query)('query')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], MapController.prototype, "geocode", null);
exports.MapController = MapController = __decorate([
    (0, swagger_1.ApiTags)('Map - 지도'),
    (0, common_1.Controller)('map'),
    __metadata("design:paramtypes", [map_service_1.MapService])
], MapController);
//# sourceMappingURL=map.controller.js.map