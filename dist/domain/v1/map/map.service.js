"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MapService = void 0;
const common_1 = require("@nestjs/common");
const response_dto_1 = require("../../../shared/dto/response.dto");
let MapService = class MapService {
    async resolveGeocode(query) {
        const normalizedQuery = query.trim();
        if (!normalizedQuery) {
            throw new common_1.NotFoundException('검색어를 입력해주세요.');
        }
        const keyId = process.env.NAVER_MAP_GEOCODE_KEY_ID;
        const key = process.env.NAVER_MAP_GEOCODE_KEY;
        if (!keyId || !key) {
            throw new common_1.InternalServerErrorException('NAVER_MAP_GEOCODE_KEY_ID 또는 NAVER_MAP_GEOCODE_KEY가 설정되지 않았습니다.');
        }
        const url = new URL('https://maps.apigw.ntruss.com/map-geocode/v2/geocode');
        url.searchParams.set('query', normalizedQuery);
        const response = await fetch(url, {
            headers: {
                'X-NCP-APIGW-API-KEY-ID': keyId,
                'X-NCP-APIGW-API-KEY': key,
            },
        });
        if (!response.ok) {
            throw new common_1.BadGatewayException('네이버 지오코드 API 호출에 실패했습니다.');
        }
        const data = (await response.json());
        const first = data.addresses?.find((item) => Boolean(item.x?.length) && Boolean(item.y?.length)) ?? data.addresses?.[0];
        if (first == null || first.x == null || first.y == null) {
            throw new common_1.NotFoundException('검색 결과를 찾을 수 없습니다.');
        }
        return {
            query: normalizedQuery,
            address: first.roadAddress || first.jibunAddress || normalizedQuery,
            latitude: Number(first.y),
            longitude: Number(first.x),
        };
    }
    async geocode(query) {
        const result = await this.resolveGeocode(query);
        return new response_dto_1.ResponseDto(result);
    }
};
exports.MapService = MapService;
exports.MapService = MapService = __decorate([
    (0, common_1.Injectable)()
], MapService);
//# sourceMappingURL=map.service.js.map