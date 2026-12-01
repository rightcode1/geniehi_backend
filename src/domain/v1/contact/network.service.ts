import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CommonUtils } from '../../../shared/utils/common.utils';

export type NetworkMember = {
  userId: number;
  degree: 1 | 2;
  latitude: number | null;
  longitude: number | null;
};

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
