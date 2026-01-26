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
    async create(requestDto) {
        const saved = await this.areaRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, saved, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const { skip, take } = queries.getPagingProps();
        const [entities, totalCount] = await this.areaRepository.findAndCount({
            where: queries.si ? { si: queries.si } : {},
            order: { si: 'asc', gu: 'asc' },
            skip,
            take,
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findNearby(queries) {
        const take = Math.min(Math.max(queries.limit ?? 50, 1), 100);
        const qb = this.areaRepository
            .createQueryBuilder('area')
            .addSelect('6371 * acos(cos(radians(:lat)) * cos(radians(area.latitude)) * cos(radians(area.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(area.latitude)))', 'distance')
            .orderBy('distance', 'ASC')
            .setParameters({ lat: queries.latitude, lng: queries.longitude })
            .take(take);
        const entities = await qb.getMany();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, entities, {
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