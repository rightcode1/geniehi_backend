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
    _normalizeDongKeyword(value) {
        return (value ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/(\D)\d+(동)/g, '$1$2')
            .replace(/(^|\s)\d+(동)/g, '$1$2');
    }
    _quoteIdent(name) {
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
            throw new Error(`Invalid identifier: ${name}`);
        }
        return `"${name}"`;
    }
    async _pickColumn(table, candidates) {
        const rows = await this.areaRepository.manager.query(`
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = $1
      `, [table]);
        const available = new Set(rows.map((r) => String(r.column_name).toLowerCase()));
        for (const c of candidates) {
            if (available.has(c.toLowerCase())) {
                return c;
            }
        }
        return null;
    }
    async create(requestDto) {
        const saved = await this.areaRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(area_response_dto_1.AreaResponseDto, saved, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const { skip, take } = queries.getPagingProps();
        const qb = this.areaRepository
            .createQueryBuilder('area')
            .orderBy('area.si', 'ASC')
            .addOrderBy('area.gu', 'ASC')
            .addOrderBy('area.dong', 'ASC')
            .skip(skip)
            .take(take);
        if (queries.si) {
            qb.andWhere('area.si = :si', { si: queries.si });
        }
        if (queries.gu) {
            qb.andWhere('area.gu = :gu', { gu: queries.gu });
        }
        if (queries.dong) {
            qb.andWhere('area.dong = :dong', { dong: queries.dong });
        }
        if (queries.search?.trim()) {
            const search = queries.search.trim();
            const keyword = `%${search}%`;
            const normalizedKeyword = `%${this._normalizeDongKeyword(search)}%`;
            qb.andWhere(new typeorm_2.Brackets((where) => {
                where
                    .where('area.si LIKE :keyword', { keyword })
                    .orWhere('area.gu LIKE :keyword', { keyword })
                    .orWhere('area.dong LIKE :keyword', { keyword })
                    .orWhere('area.address LIKE :keyword', { keyword })
                    .orWhere("regexp_replace(area.dong, '(^|[^0-9])([0-9]+)(동)', '\\1\\3', 'g') LIKE :normalizedKeyword", { normalizedKeyword })
                    .orWhere("regexp_replace(area.address, '(^|[^0-9])([0-9]+)(동)', '\\1\\3', 'g') LIKE :normalizedKeyword", { normalizedKeyword });
            }));
        }
        const [entities, totalCount] = await qb.getManyAndCount();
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
    async importSgisDong() {
        const manager = this.areaRepository.manager;
        const dongNameCol = await this._pickColumn('sgis_dong_raw', [
            'adm_nm',
            'adm_dr_nm',
            'emd_nm',
            'dong_nm',
        ]);
        const dongGeomCol = await this._pickColumn('sgis_dong_raw', ['geom', 'wkb_geometry']);
        const sigunguNameCol = await this._pickColumn('sgis_sigungu_raw', [
            'adm_nm',
            'sgg_nm',
            'sigungu_nm',
            'signgu_nm',
        ]);
        const sigunguGeomCol = await this._pickColumn('sgis_sigungu_raw', [
            'geom',
            'wkb_geometry',
        ]);
        const sidoNameCol = await this._pickColumn('sgis_sido_raw', [
            'adm_nm',
            'sido_nm',
            'ctprvn_nm',
        ]);
        const sidoGeomCol = await this._pickColumn('sgis_sido_raw', ['geom', 'wkb_geometry']);
        if (!dongNameCol ||
            !dongGeomCol ||
            !sigunguNameCol ||
            !sigunguGeomCol ||
            !sidoNameCol ||
            !sidoGeomCol) {
            throw new common_1.NotFoundException('SGIS 원천 테이블/컬럼을 찾을 수 없습니다. sgis_dong_raw, sgis_sigungu_raw, sgis_sido_raw 적재 상태를 확인해주세요.');
        }
        const dName = this._quoteIdent(dongNameCol);
        const dGeom = this._quoteIdent(dongGeomCol);
        const gName = this._quoteIdent(sigunguNameCol);
        const gGeom = this._quoteIdent(sigunguGeomCol);
        const sName = this._quoteIdent(sidoNameCol);
        const sGeom = this._quoteIdent(sidoGeomCol);
        const dongCodeCol = await this._pickColumn('sgis_dong_raw', ['adm_cd', 'adm_dr_cd', 'emd_cd']);
        const sigunguCodeCol = await this._pickColumn('sgis_sigungu_raw', [
            'sgg_cd',
            'sigungu_cd',
            'adm_cd',
        ]);
        const sidoCodeCol = await this._pickColumn('sgis_sido_raw', [
            'sido_cd',
            'ctprvn_cd',
            'adm_cd',
        ]);
        await manager.query('DELETE FROM area WHERE dong IS NOT NULL');
        await manager.query("SELECT setval(pg_get_serial_sequence('area', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM area");
        if (dongCodeCol && sigunguCodeCol && sidoCodeCol) {
            const dCode = this._quoteIdent(dongCodeCol);
            const gCode = this._quoteIdent(sigunguCodeCol);
            const sCode = this._quoteIdent(sidoCodeCol);
            await manager.query(`
        WITH dong_points AS (
          SELECT
            ${dName}::text AS dong_name,
            ${dCode}::text AS dong_code,
            ST_PointOnSurface(${dGeom}) AS pt
          FROM sgis_dong_raw
          WHERE ${dGeom} IS NOT NULL
            AND ${dCode} IS NOT NULL
        )
        INSERT INTO area (si, gu, dong, address, latitude, longitude)
        SELECT
          s.${sName}::text AS si,
          g.${gName}::text AS gu,
          d.dong_name AS dong,
          CONCAT_WS(' ', s.${sName}::text, g.${gName}::text, d.dong_name) AS address,
          ST_Y(ST_Transform(d.pt, 4326)) AS latitude,
          ST_X(ST_Transform(d.pt, 4326)) AS longitude
        FROM dong_points d
        JOIN sgis_sigungu_raw g ON LEFT(d.dong_code, 5) = g.${gCode}::text
        JOIN sgis_sido_raw s ON LEFT(d.dong_code, 2) = s.${sCode}::text
        WHERE d.dong_name IS NOT NULL
          AND d.dong_name <> ''
      `);
        }
        else {
            await manager.query(`
        WITH dong_points AS (
          SELECT
            ${dName}::text AS dong_name,
            ST_PointOnSurface(${dGeom}) AS pt
          FROM sgis_dong_raw
          WHERE ${dGeom} IS NOT NULL
        )
        INSERT INTO area (si, gu, dong, address, latitude, longitude)
        SELECT
          ${sName}::text AS si,
          ${gName}::text AS gu,
          d.dong_name AS dong,
          CONCAT_WS(' ', ${sName}::text, ${gName}::text, d.dong_name) AS address,
          ST_Y(ST_Transform(d.pt, 4326)) AS latitude,
          ST_X(ST_Transform(d.pt, 4326)) AS longitude
        FROM dong_points d
        JOIN sgis_sigungu_raw g ON ST_Intersects(g.${gGeom}, d.pt)
        JOIN sgis_sido_raw s ON ST_Intersects(s.${sGeom}, d.pt)
        WHERE d.dong_name IS NOT NULL
          AND d.dong_name <> ''
      `);
        }
        const rows = await manager.query('SELECT COUNT(*)::int AS count FROM area WHERE dong IS NOT NULL');
        return new response_dto_1.ResponseDto({ insertedCount: Number(rows?.[0]?.count ?? 0) });
    }
    async removeWithoutDong() {
        const manager = this.areaRepository.manager;
        const rows = await manager.query(`
      WITH deleted AS (
        DELETE FROM area
        WHERE dong IS NULL OR btrim(dong) = ''
        RETURNING id
      )
      SELECT COUNT(*)::int AS count FROM deleted
    `);
        return new response_dto_1.ResponseDto({ deletedCount: Number(rows?.[0]?.count ?? 0) });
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