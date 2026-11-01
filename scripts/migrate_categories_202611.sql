-- =====================================================================
-- 카테고리 개편 (17개 → 16개) 기존 데이터 변환
--
-- 대상
--   company.category    : '라벨' 또는 '라벨 > 2차, 2차'      → 앞의 1차 라벨만 변경
--   discount.category1  : 'a,b,c' (TypeORM simple-array)    → 항목별 변경, 중복 제거
--   interest.category   : 'a, b, c' (앱 관심 카테고리 화면) → 항목별 변경, 중복 제거
--
-- 항목이 정확히 일치할 때만 바꾼다. (부분 문자열 치환 X)
-- 여러 번 실행해도 결과가 같다. (새 라벨은 변환 대상이 아님)
-- 2차 카테고리(discount.category2, company '>' 뒤)는 이름이 바뀌지 않아 그대로 둔다.
--
-- 실행:  psql "$DATABASE_URL" -f scripts/migrate_categories_202611.sql
-- 미리보기만 하려면 맨 아래 COMMIT 을 ROLLBACK 으로 바꿔 실행한다.
-- =====================================================================

BEGIN;

CREATE TEMP TABLE category_rename (
  old_label text PRIMARY KEY,
  new_label text NOT NULL
) ON COMMIT DROP;

INSERT INTO category_rename (old_label, new_label) VALUES
  -- 업체/할인 화면에서 쓰던 라벨
  ('음식/카페',       '맛집/카페'),
  ('여행/티켓(숙박)', '여행/숙박'),
  ('마트/식품',       '마트/생활용품'),
  ('생활/주방',       '마트/생활용품'),
  ('헬스/건강식품',   '건강/의료'),
  ('생활/서비스',     '생활서비스'),
  ('완구/문구',       '문구/사무/완구'),
  -- 관심 카테고리 화면에서 쓰던 라벨 (업체/할인과 이름이 달랐음)
  ('여행/티켓',       '여행/숙박'),
  ('패션/쇼핑',       '패션/소품'),
  ('자동차 용품',     '자동차/용품'),
  ('출산/육아',       '출산/유아동'),
  ('인테리어',        '가구/인테리어'),
  ('헬스/건강',       '건강/의료'),
  ('액티비티',        '놀이/액티비티'),
  ('반려동물',        '반려동물/용품');

-- ---------------------------------------------------------------------
-- 변경 전 건수
-- ---------------------------------------------------------------------
SELECT 'before' AS step,
  (SELECT count(*) FROM company c JOIN category_rename r
     ON c.category = r.old_label
     OR c.category LIKE r.old_label || ' >%'
     OR c.category LIKE r.old_label || '>%')                                AS company_rows,
  (SELECT count(*) FROM discount d WHERE EXISTS (
     SELECT 1 FROM unnest(string_to_array(d.category1, ',')) e(label)
     JOIN category_rename r ON r.old_label = trim(e.label)))                  AS discount_rows,
  (SELECT count(*) FROM interest i WHERE EXISTS (
     SELECT 1 FROM unnest(string_to_array(i.category, ',')) e(label)
     JOIN category_rename r ON r.old_label = trim(e.label)))                  AS interest_rows;

-- ---------------------------------------------------------------------
-- 1) company.category : 앞의 1차 라벨만 교체
-- ---------------------------------------------------------------------
UPDATE company c
SET category = r.new_label || substr(c.category, char_length(r.old_label) + 1)
FROM category_rename r
WHERE c.category = r.old_label
   OR c.category LIKE r.old_label || ' >%'
   OR c.category LIKE r.old_label || '>%';

-- ---------------------------------------------------------------------
-- 2) discount.category1 : 'a,b' 항목별 교체 (순서 유지, 중복 제거)
-- ---------------------------------------------------------------------
UPDATE discount d
SET category1 = mapped.value
FROM (
  SELECT d2.id,
         string_agg(m.label, ',' ORDER BY m.pos) AS value
  FROM discount d2
  CROSS JOIN LATERAL (
    SELECT COALESCE(r.new_label, trim(e.label)) AS label,
           min(e.pos)                           AS pos
    FROM unnest(string_to_array(d2.category1, ',')) WITH ORDINALITY e(label, pos)
    LEFT JOIN category_rename r ON r.old_label = trim(e.label)
    WHERE trim(e.label) <> ''
    GROUP BY 1
  ) m
  WHERE EXISTS (
    SELECT 1 FROM unnest(string_to_array(d2.category1, ',')) e(label)
    JOIN category_rename r ON r.old_label = trim(e.label))
  GROUP BY d2.id
) mapped
WHERE d.id = mapped.id;

-- ---------------------------------------------------------------------
-- 3) interest.category : 'a, b' 항목별 교체 (순서 유지, 중복 제거)
-- ---------------------------------------------------------------------
UPDATE interest i
SET category = mapped.value
FROM (
  SELECT i2.id,
         string_agg(m.label, ', ' ORDER BY m.pos) AS value
  FROM interest i2
  CROSS JOIN LATERAL (
    SELECT COALESCE(r.new_label, trim(e.label)) AS label,
           min(e.pos)                           AS pos
    FROM unnest(string_to_array(i2.category, ',')) WITH ORDINALITY e(label, pos)
    LEFT JOIN category_rename r ON r.old_label = trim(e.label)
    WHERE trim(e.label) <> ''
    GROUP BY 1
  ) m
  WHERE EXISTS (
    SELECT 1 FROM unnest(string_to_array(i2.category, ',')) e(label)
    JOIN category_rename r ON r.old_label = trim(e.label))
  GROUP BY i2.id
) mapped
WHERE i.id = mapped.id;

-- ---------------------------------------------------------------------
-- 변경 후 건수 (모두 0 이어야 한다)
-- ---------------------------------------------------------------------
SELECT 'after' AS step,
  (SELECT count(*) FROM company c JOIN category_rename r
     ON c.category = r.old_label
     OR c.category LIKE r.old_label || ' >%'
     OR c.category LIKE r.old_label || '>%')                                AS company_rows,
  (SELECT count(*) FROM discount d WHERE EXISTS (
     SELECT 1 FROM unnest(string_to_array(d.category1, ',')) e(label)
     JOIN category_rename r ON r.old_label = trim(e.label)))                  AS discount_rows,
  (SELECT count(*) FROM interest i WHERE EXISTS (
     SELECT 1 FROM unnest(string_to_array(i.category, ',')) e(label)
     JOIN category_rename r ON r.old_label = trim(e.label)))                  AS interest_rows;

COMMIT;
