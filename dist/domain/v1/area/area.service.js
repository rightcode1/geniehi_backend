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
exports.AreaService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const area_entity_1 = require("./entities/area.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const area_response_dto_1 = require("./dto/res/area-response.dto");
let AreaService = class AreaService {
    constructor(areaRepository) {
        this.areaRepository = areaRepository;
    }
    _distanceKm(lat1, lon1, lat2, lon2) {
        const toRad = (v) => (v * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) *
                Math.cos(toRad(lat2)) *
                Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    _extractDongFromAddress(address) {
        const parts = (address ?? '')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
        if (parts.length < 3)
            return '';
        return parts[2];
    }
    async create(requestDto) {
        const saved = await this.areaRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, saved, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const { skip, take } = queries.getPagingProps();
        const where = {};
        if (queries.si)
            where.si = queries.si;
        if (queries.gu)
            where.gu = queries.gu;
        if (queries.dong)
            where.dong = queries.dong;
        const [entities, totalCount] = await this.areaRepository.findAndCount({
            where,
            order: { si: 'asc', gu: 'asc', dong: 'asc' },
            skip,
            take,
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findNearby(queries) {
        const take = Math.min(Math.max(queries.limit ?? 50, 1), 100);
        const unit = queries.unit === 'gu' ? 'gu' : 'dong';
        const entities = await this.areaRepository.find();
        const buckets = new Map();
        for (const a of entities) {
            const si = (a.si ?? '').trim();
            const gu = (a.gu ?? '').trim();
            const dong = ((a.dong ?? '').trim() || this._extractDongFromAddress(a.address)).trim();
            if (!si || !gu)
                continue;
            const key = unit === 'dong' ? `${si}|${gu}|${dong}` : `${si}|${gu}`;
            const cur = buckets.get(key);
            if (!cur) {
                buckets.set(key, {
                    id: a.id,
                    si,
                    gu,
                    dong,
                    address: a.address,
                    sumLat: a.latitude,
                    sumLng: a.longitude,
                    count: 1,
                });
                continue;
            }
            cur.sumLat += a.latitude;
            cur.sumLng += a.longitude;
            cur.count += 1;
        }
        const rows = Array.from(buckets.values())
            .map((b) => {
            const latitude = b.sumLat / b.count;
            const longitude = b.sumLng / b.count;
            const distance = this._distanceKm(queries.latitude, queries.longitude, latitude, longitude);
            return {
                id: b.id,
                si: b.si,
                gu: b.gu,
                dong: b.dong,
                address: b.address,
                latitude,
                longitude,
                distance,
            };
        })
            .sort((a, b) => a.distance - b.distance)
            .slice(0, take)
            .map(({ distance, ...rest }) => rest);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, rows, {
            excludeExtraneousValues: true,
        }));
    }
    async findOne(id) {
        const entity = await this.areaRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.areaRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
        }
        await entity.update(requestDto);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.areaRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
        }
        await entity.softRemove();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.AreaService = AreaService;
exports.AreaService = AreaService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(area_entity_1.Area)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AreaService);
//# sourceMappingURL=area.service.js.map