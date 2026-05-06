import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Area } from './entities/area.entity';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { QueryAreaNearRequestDto } from './dto/req/query-area-near-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { AreaResponseDto } from './dto/res/area-response.dto';

@Injectable()
export class AreaService {
  constructor(
    @InjectRepository(Area)
    private readonly areaRepository: Repository<Area>,
  ) {}

  private _distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private _extractDongFromAddress(address?: string) {
    const parts = (address ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length < 3) return '';
    return parts[2];
  }

  private _normalizeDongKeyword(value?: string) {
    return (value ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/(\D)\d+(동)/g, '$1$2')
      .replace(/(^|\s)\d+(동)/g, '$1$2');
  }

  private _quoteIdent(name: string) {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
      throw new Error(`Invalid identifier: ${name}`);
    }
    return `"${name}"`;
  }

  private async _pickColumn(
    table: string,
    candidates: string[],
  ): Promise<string | null> {
    const rows = await this.areaRepository.manager.query(
      `
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = $1
      `,
      [table],
    );

    const available = new Set<string>(
      (rows as Array<{ column_name: string }>).map((r) =>
        String(r.column_name).toLowerCase(),
      ),
    );

    for (const c of candidates) {
      if (available.has(c.toLowerCase())) {
        return c;
      }
    }
    return null;
  }

  async create(
    requestDto: CreateAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto>> {
    const saved = await this.areaRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(AreaResponseDto, saved, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(
    queries: QueryAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto[]>> {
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
      qb.andWhere(
        new Brackets((where) => {
          where
            .where('area.si LIKE :keyword', { keyword })
            .orWhere('area.gu LIKE :keyword', { keyword })
            .orWhere('area.dong LIKE :keyword', { keyword })
            .orWhere('area.address LIKE :keyword', { keyword })
            .orWhere(
              "regexp_replace(area.dong, '(^|[^0-9])([0-9]+)(동)', '\\1\\3', 'g') LIKE :normalizedKeyword",
              { normalizedKeyword },
            )
            .orWhere(
              "regexp_replace(area.address, '(^|[^0-9])([0-9]+)(동)', '\\1\\3', 'g') LIKE :normalizedKeyword",
              { normalizedKeyword },
            );
        }),
      );
    }

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findNearby(
    queries: QueryAreaNearRequestDto,
  ): Promise<ResponseDto<AreaResponseDto[]>> {
    const take = Math.min(Math.max(queries.limit ?? 50, 1), 100);
    const unit = queries.unit === 'gu' ? 'gu' : 'dong';

    const entities = await this.areaRepository.find();

    type Bucket = {
      id: number;
      si: string;
      gu: string;
      dong: string;
      address: string;
      sumLat: number;
      sumLng: number;
      count: number;
    };

    const buckets = new Map<string, Bucket>();

    for (const a of entities) {
      const si = (a.si ?? '').trim();
      const gu = (a.gu ?? '').trim();
      const dong = ((a.dong ?? '').trim() || this._extractDongFromAddress(a.address)).trim();

      if (!si || !gu) continue;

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
        const distance = this._distanceKm(
          queries.latitude,
          queries.longitude,
          latitude,
          longitude,
        );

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

    return new ResponseDto(
      plainToInstance(AreaResponseDto, rows, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async importSgisDong(): Promise<ResponseDto<{ insertedCount: number }>> {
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

    if (
      !dongNameCol ||
      !dongGeomCol ||
      !sigunguNameCol ||
      !sigunguGeomCol ||
      !sidoNameCol ||
      !sidoGeomCol
    ) {
      throw new NotFoundException(
        'SGIS 원천 테이블/컬럼을 찾을 수 없습니다. sgis_dong_raw, sgis_sigungu_raw, sgis_sido_raw 적재 상태를 확인해주세요.',
      );
    }

    const dName = this._quoteIdent(dongNameCol);
    const dGeom = this._quoteIdent(dongGeomCol);
    const gName = this._quoteIdent(sigunguNameCol);
    const gGeom = this._quoteIdent(sigunguGeomCol);
    const sName = this._quoteIdent(sidoNameCol);
    const sGeom = this._quoteIdent(sidoGeomCol);

    // 코드 조인이 가능하면 공간 조인보다 훨씬 빠르고 안정적이다.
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

    // PK 중복 방지: 시퀀스를 현재 최대 id 기준으로 재동기화
    await manager.query(
      "SELECT setval(pg_get_serial_sequence('area', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM area",
    );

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
    } else {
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

    const rows = await manager.query(
      'SELECT COUNT(*)::int AS count FROM area WHERE dong IS NOT NULL',
    );

    return new ResponseDto({ insertedCount: Number(rows?.[0]?.count ?? 0) });
  }

  async removeWithoutDong(): Promise<ResponseDto<{ deletedCount: number }>> {
    const manager = this.areaRepository.manager;
    const rows = await manager.query(`
      WITH deleted AS (
        DELETE FROM area
        WHERE dong IS NULL OR btrim(dong) = ''
        RETURNING id
      )
      SELECT COUNT(*)::int AS count FROM deleted
    `);

    return new ResponseDto({ deletedCount: Number(rows?.[0]?.count ?? 0) });
  }

  async findOne(id: number): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(
    id: number,
    requestDto: UpdateAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    await entity.update(requestDto);

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    await entity.softRemove();

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
