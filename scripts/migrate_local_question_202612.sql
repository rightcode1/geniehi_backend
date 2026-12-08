-- 동네 질문 (지인이 아니어도 질문 위치 근처 사용자에게 묻기) 2026-12
-- 운영 DB는 DATABASE_SYNCHRONIZE=false 이므로 배포 전에 한 번 실행한다. 여러 번 실행해도 안전하다.
--   sudo -u postgres psql -d geniehi -f scripts/migrate_local_question_202612.sql
BEGIN;

DO $$ BEGIN
  CREATE TYPE question_scope_enum AS ENUM ('NETWORK', 'LOCAL');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE question
  ADD COLUMN IF NOT EXISTS scope question_scope_enum NOT NULL DEFAULT 'NETWORK',
  ADD COLUMN IF NOT EXISTS latitude double precision,
  ADD COLUMN IF NOT EXISTS longitude double precision,
  ADD COLUMN IF NOT EXISTS "locationName" character varying,
  ADD COLUMN IF NOT EXISTS "radiusKm" integer,
  ADD COLUMN IF NOT EXISTS "localCount" integer NOT NULL DEFAULT 0;

-- TypeORM 이 만드는 인덱스 이름과 같게 둔다.
CREATE INDEX IF NOT EXISTS "IDX_59f9eccab23d60120bf27cd587" ON question (scope);

COMMENT ON COLUMN question.scope IS '전달 대상 (지인망 / 동네)';
COMMENT ON COLUMN question.degree IS '전달 범위 (1촌 / 2촌, 동네 질문은 0)';
COMMENT ON COLUMN question.latitude IS '동네 질문 위도';
COMMENT ON COLUMN question.longitude IS '동네 질문 경도';
COMMENT ON COLUMN question."locationName" IS '동네 질문 위치 주소 (시도 시군구 동, 표시용)';
COMMENT ON COLUMN question."radiusKm" IS '동네 질문 반경 (km)';
COMMENT ON COLUMN question."localCount" IS '전달된 동네 사용자 수';
COMMENT ON COLUMN question_recipient.degree IS '질문자 기준 촌수 (1/2, 동네 사용자는 0)';
COMMENT ON COLUMN answer.degree IS '질문자 기준 답변자 촌수 (1/2, 동네 사용자는 0)';

COMMIT;
