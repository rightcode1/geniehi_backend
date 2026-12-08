import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CommonUtils } from '../../../shared/utils/common.utils';

export type NetworkMember = {
  userId: number;
  degree: 1 | 2;
  latitude: number | null;
  longitude: number | null;
};

/**
 * 두 좌표 사이 거리(km)를 구하는 SQL 식 (하버사인).
 * 인자는 SQL 식 문자열이다. 예) haversineKmSql('u.latitude', 'u.longitude', '$2', '$3')
 */
export function haversineKmSql(
  lat1: string,
  lng1: string,
  lat2: string,
  lng2: string,
) {
  return `(6371 * 2 * ASIN(SQRT(
    POWER(SIN(RADIANS((${lat2}) - (${lat1})) / 2), 2) +
    COS(RADIANS(${lat1})) * COS(RADIANS(${lat2})) *
    POWER(SIN(RADIANS((${lng2}) - (${lng1})) / 2), 2)
  )))`;
}

type NetworkRow = {
  userId: number;
  degree: number;
  latitude: number | null;
  longitude: number | null;
};

/**
 * 지인망 계산.
 *
 * - 1촌: 둘 다 가입했고, 서로의 연락처에 상대 번호(해시)가 있는 사이.
 * - 2촌: 1촌의 1촌 중 나 자신과 1촌을 뺀 사람.
 * - 차단: 내가 차단했거나 나를 차단한 사람은 결과에서 뺀다.
 * - 비활성(정지) 유저는 뺀다.
 */
@Injectable()
export class NetworkService {
  constructor(private readonly dataSource: DataSource) {}

  async findMembers(
    userId: number,
    maxDegree: 1 | 2,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<NetworkMember[]> {
    const rows: NetworkRow[] = await manager.query(
      `
      WITH me AS (
        SELECT id, "telHash" FROM "user" WHERE id = $1 AND "deletedAt" IS NULL
      ),
      -- (a -> b) 상호 저장된 1촌 관계를 구하는 기본 단위
      f1 AS (
        SELECT DISTINCT u.id, u."telHash"
        FROM me
        JOIN contact c1 ON c1."userId" = me.id AND c1."deletedAt" IS NULL
        JOIN "user" u ON u."telHash" = c1."telHash"
          AND u.id <> me.id AND u."isActive" = true AND u."deletedAt" IS NULL
        JOIN contact c2 ON c2."userId" = u.id AND c2."telHash" = me."telHash"
          AND c2."deletedAt" IS NULL
      ),
      f2 AS (
        SELECT DISTINCT u.id
        FROM f1
        JOIN contact c1 ON c1."userId" = f1.id AND c1."deletedAt" IS NULL
        JOIN "user" u ON u."telHash" = c1."telHash"
          AND u."isActive" = true AND u."deletedAt" IS NULL
        JOIN contact c2 ON c2."userId" = u.id AND c2."telHash" = f1."telHash"
          AND c2."deletedAt" IS NULL
        WHERE $2::int >= 2
          AND u.id <> $1
          AND u.id NOT IN (SELECT id FROM f1)
      ),
      members AS (
        SELECT id, 1 AS degree FROM f1
        UNION ALL
        SELECT id, 2 AS degree FROM f2
      )
      SELECT m.id AS "userId", m.degree, u.latitude, u.longitude
      FROM members m
      JOIN "user" u ON u.id = m.id
      CROSS JOIN me
      WHERE NOT EXISTS (
          SELECT 1 FROM contact_block b
          WHERE b."userId" = me.id AND b."telHash" = u."telHash" AND b."deletedAt" IS NULL
        )
        AND NOT EXISTS (
          SELECT 1 FROM contact_block b
          WHERE b."userId" = u.id AND b."telHash" = me."telHash" AND b."deletedAt" IS NULL
        )
      `,
      [userId, maxDegree],
    );

    return rows.map((r) => ({
      userId: Number(r.userId),
      degree: Number(r.degree) === 1 ? 1 : 2,
      latitude: r.latitude == null ? null : Number(r.latitude),
      longitude: r.longitude == null ? null : Number(r.longitude),
    }));
  }

  /**
   * 동네 사용자: 지인 여부와 상관없이, 지역 설정 위치가 (lat, lng) 반경 안에 있는 사용자.
   * 나 자신, 비활성·탈퇴 유저, 서로 차단한 사람은 뺀다.
   */
  async findNearby(
    userId: number,
    point: { latitude: number; longitude: number; radiusKm: number },
    manager: EntityManager = this.dataSource.manager,
  ): Promise<number[]> {
    const { latitude, longitude, radiusKm } = point;
    // 인덱스 없이도 전체 계산을 줄이기 위한 사각형 범위 (위도 1도 ≈ 111km)
    const dLat = radiusKm / 111;
    const dLng =
      radiusKm / (111 * Math.max(Math.cos((latitude * Math.PI) / 180), 0.01));

    const rows: { userId: number }[] = await manager.query(
      `
      WITH me AS (
        SELECT id, "telHash" FROM "user" WHERE id = $1 AND "deletedAt" IS NULL
      )
      SELECT u.id AS "userId"
      FROM "user" u
      CROSS JOIN me
      WHERE u.id <> me.id
        AND u."isActive" = true
        AND u."deletedAt" IS NULL
        AND u.latitude BETWEEN $2::float8 - $5::float8 AND $2::float8 + $5::float8
        AND u.longitude BETWEEN $3::float8 - $6::float8 AND $3::float8 + $6::float8
        AND ${haversineKmSql('u.latitude', 'u.longitude', '$2::float8', '$3::float8')} <= $4::float8
        AND NOT EXISTS (
          SELECT 1 FROM contact_block b
          WHERE b."userId" = me.id AND b."telHash" = u."telHash" AND b."deletedAt" IS NULL
        )
        AND NOT EXISTS (
          SELECT 1 FROM contact_block b
          WHERE b."userId" = u.id AND b."telHash" = me."telHash" AND b."deletedAt" IS NULL
        )
      `,
      [userId, latitude, longitude, radiusKm, dLat, dLng],
    );
    return rows.map((r) => Number(r.userId));
  }

  /** 두 사람 중 한쪽이라도 상대를 차단했는지 */
  async isBlockedBetween(
    userA: number,
    userB: number,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<boolean> {
    const rows: unknown[] = await manager.query(
      `
      SELECT 1
      FROM "user" a
      JOIN "user" b ON b.id = $2
      WHERE a.id = $1
        AND EXISTS (
          SELECT 1 FROM contact_block cb
          WHERE cb."deletedAt" IS NULL
            AND ((cb."userId" = a.id AND cb."telHash" = b."telHash")
              OR (cb."userId" = b.id AND cb."telHash" = a."telHash"))
        )
      LIMIT 1
      `,
      [userA, userB],
    );
    return rows.length > 0;
  }

  /**
   * 질문자의 지역 설정을 적용한다. (받는 사람 기준)
   * 받는 사람이 지역 설정에서 정한 위치가 반경 안에 있어야 하고, 위치가 없으면 뺀다.
   */
  static filterByRegion(
    members: NetworkMember[],
    region: { latitude: number; longitude: number; radiusKm: number },
  ): NetworkMember[] {
    return members.filter(
      (m) =>
        m.latitude != null &&
        m.longitude != null &&
        CommonUtils.calcDistance(
          region.latitude,
          region.longitude,
          m.latitude,
          m.longitude,
        ) <= region.radiusKm,
    );
  }
}
