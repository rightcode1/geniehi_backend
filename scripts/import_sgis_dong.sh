#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   npm run import:sgis-dong
#   npm run import:sgis-dong -- --shp "/path/to/bnd_dong_00_2025_2Q.shp"
#
# Required env vars:
#   PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD

SHP_DEFAULT="/Users/nala/Downloads/국가데이터처_SGIS 행정구역 통계 및 경계/2. 경계/3. 2025년 2분기 기준 행정동 경계/bnd_dong_00_2025_2Q.shp"
RAW_TABLE="sgis_dong_raw"

SHP_PATH="$SHP_DEFAULT"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --shp)
      SHP_PATH="$2"
      shift 2
      ;;
    --table)
      RAW_TABLE="$2"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

for cmd in psql ogr2ogr; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing command: $cmd" >&2
    exit 1
  fi
done

if [[ ! -f "$SHP_PATH" ]]; then
  echo "Shapefile not found: $SHP_PATH" >&2
  exit 1
fi

for v in PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD; do
  if [[ -z "${!v:-}" ]]; then
    echo "Missing env: $v" >&2
    exit 1
  fi
done

PSQL=(psql -v ON_ERROR_STOP=1)

pick_col() {
  local table="$1"; shift
  for c in "$@"; do
    local found
    found="$(${PSQL[@]} -tA -c "
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema='public'
        AND table_name='${table}'
        AND lower(column_name)=lower('${c}')
      LIMIT 1
    ")"
    if [[ -n "$found" ]]; then
      echo "$found"
      return 0
    fi
  done
  echo ""
}

echo "[1/5] Enable PostGIS"
${PSQL[@]} -c "CREATE EXTENSION IF NOT EXISTS postgis;"

echo "[2/5] Import SHP -> ${RAW_TABLE}"
ogr2ogr -f PostgreSQL \
  "PG:host=${PGHOST} port=${PGPORT} dbname=${PGDATABASE} user=${PGUSER} password=${PGPASSWORD}" \
  "$SHP_PATH" \
  -nln "$RAW_TABLE" \
  -overwrite \
  -nlt PROMOTE_TO_MULTI \
  -lco GEOMETRY_NAME=geom

echo "[3/5] Detect SGIS columns"
SI_COL="$(pick_col "$RAW_TABLE" sido_nm ctprvn_nm sido sido_name ctp_kor_nm)"
GU_COL="$(pick_col "$RAW_TABLE" sgg_nm sigungu_nm signgu_nm sigungu sig_kor_nm)"
DONG_COL="$(pick_col "$RAW_TABLE" adm_dr_nm emd_nm dong_nm adm_nm emd_kor_nm)"
ADM_FULL_COL="$(pick_col "$RAW_TABLE" adm_nm adm_dr_nm)"

USE_FULL_NAME=0
if [[ -z "$SI_COL" || -z "$GU_COL" || -z "$DONG_COL" ]]; then
  if [[ -n "$ADM_FULL_COL" ]]; then
    USE_FULL_NAME=1
    echo "Detected fallback column => full_name:${ADM_FULL_COL}" 
  else
    echo "Failed to detect required columns in ${RAW_TABLE}." >&2
    echo "Detected columns:" >&2
    ${PSQL[@]} -c "SELECT column_name FROM information_schema.columns WHERE table_name='${RAW_TABLE}' ORDER BY ordinal_position;" >&2
    exit 1
  fi
else
  echo "Detected => si:${SI_COL} gu:${GU_COL} dong:${DONG_COL}"
fi

echo "[4/5] Ensure area schema"
${PSQL[@]} -c "ALTER TABLE area ADD COLUMN IF NOT EXISTS dong varchar(50);"

echo "[5/5] Compute dong representative points and upsert into area"
if [[ "$USE_FULL_NAME" -eq 1 ]]; then
${PSQL[@]} <<SQL
DROP TABLE IF EXISTS sgis_dong_center;

CREATE TABLE sgis_dong_center AS
WITH src AS (
  SELECT
    regexp_split_to_array(trim(COALESCE("${ADM_FULL_COL}"::text, '')), E'\\\\s+') AS tokens,
    geom
  FROM "${RAW_TABLE}"
  WHERE geom IS NOT NULL
), norm AS (
  SELECT
    CASE WHEN array_length(tokens, 1) >= 1 THEN tokens[1] ELSE '' END AS si,
    CASE WHEN array_length(tokens, 1) >= 3 THEN tokens[2] ELSE '' END AS gu,
    CASE
      WHEN array_length(tokens, 1) >= 3 THEN array_to_string(tokens[3:array_length(tokens, 1)], ' ')
      WHEN array_length(tokens, 1) = 2 THEN tokens[2]
      ELSE ''
    END AS dong,
    ST_Transform(ST_PointOnSurface(geom), 4326) AS geom_wgs84
  FROM src
)
SELECT * FROM norm
WHERE si <> ''
  AND dong <> '';

DELETE FROM area a
USING sgis_dong_center s
WHERE a.si = s.si
  AND COALESCE(a.gu, '') = COALESCE(s.gu, '')
  AND COALESCE(a.dong, '') = s.dong;

INSERT INTO area (si, gu, dong, address, latitude, longitude)
SELECT
  s.si,
  NULLIF(s.gu, ''),
  s.dong,
  CONCAT_WS(' ', s.si, NULLIF(s.gu, ''), s.dong) AS address,
  ST_Y(s.geom_wgs84) AS latitude,
  ST_X(s.geom_wgs84) AS longitude
FROM sgis_dong_center s;
SQL
else
${PSQL[@]} <<SQL
DROP TABLE IF EXISTS sgis_dong_center;

CREATE TABLE sgis_dong_center AS
SELECT
  trim(COALESCE("${SI_COL}"::text, '')) AS si,
  trim(COALESCE("${GU_COL}"::text, '')) AS gu,
  trim(COALESCE("${DONG_COL}"::text, '')) AS dong,
  ST_Transform(ST_PointOnSurface(geom), 4326) AS geom_wgs84
FROM "${RAW_TABLE}"
WHERE geom IS NOT NULL;

DELETE FROM area a
USING sgis_dong_center s
WHERE a.si = s.si
  AND COALESCE(a.gu, '') = COALESCE(s.gu, '')
  AND COALESCE(a.dong, '') = s.dong;

INSERT INTO area (si, gu, dong, address, latitude, longitude)
SELECT
  s.si,
  NULLIF(s.gu, ''),
  s.dong,
  CONCAT_WS(' ', s.si, NULLIF(s.gu, ''), s.dong) AS address,
  ST_Y(s.geom_wgs84) AS latitude,
  ST_X(s.geom_wgs84) AS longitude
FROM sgis_dong_center s
WHERE s.si <> ''
  AND s.dong <> '';
SQL
fi

echo "Done. You can verify with:"
echo "  psql -c \"SELECT si, gu, dong, latitude, longitude FROM area ORDER BY si, gu, dong LIMIT 20;\""
