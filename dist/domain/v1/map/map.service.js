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
        const key = process.env.KAKAO_REST_API_KEY;
        if (!key) {
            throw new common_1.InternalServerErrorException('KAKAO_REST_API_KEY가 설정되지 않았습니다.');
        }
        const url = new URL('https://dapi.kakao.com/v2/local/search/address.json');
        url.searchParams.set('query', normalizedQuery);
        const response = await fetch(url, {
            headers: {
                Authorization: `KakaoAK ${key}`,
            },
        });
        if (!response.ok) {
            throw new common_1.BadGatewayException('카카오 지오코드 API 호출에 실패했습니다.');
        }
        const data = (await response.json());
        const first = data.documents?.find((item) => Boolean(item.x?.length) && Boolean(item.y?.length)) ?? data.documents?.[0];
        if (first == null || first.x == null || first.y == null) {
            throw new common_1.NotFoundException('검색 결과를 찾을 수 없습니다.');
        }
        return {
            query: normalizedQuery,
            address: first.road_address?.address_name ||
                first.address?.address_name ||
                normalizedQuery,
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