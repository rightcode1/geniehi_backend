-- =====================================================================
-- 회비 결제 내역(subscription_payment) 초기 데이터
--
-- subscription_payment 테이블은 배포 후 서버가 처음 뜰 때(synchronize) 만들어진다.
-- 그 전에 결제한 구독은 내역이 없으므로, 구독별 최근 거래 1건을 결제 내역으로 넣는다.
-- (이후 갱신 결제는 스토어 알림/검증 때 서버가 자동으로 기록한다)
--
-- 이미 있는 거래는 건너뛰므로 여러 번 실행해도 결과가 같다.
-- 실행: 백엔드 배포 후  psql "$DATABASE_URL" -f scripts/backfill_subscription_payment_202611.sql
-- =====================================================================

BEGIN;

INSERT INTO subscription_payment
  ("subscriptionId", "userId", platform, "productId", "transactionId",
   amount, "paidAt", "periodEndAt", environment, "refundedAt", "refundReason")
SELECT s.id, s."userId", s.platform::text::subscription_payment_platform_enum, s."productId",
       s."latestTransactionId", 40000,
       -- 월 구독이라 최근 결제일 = 만료일 - 1개월 (만료일이 없으면 가입일)
       COALESCE(s."expiresAt" - interval '1 month', s."createdAt"),
       s."expiresAt", s.environment,
       CASE WHEN s.status = 'REVOKED' THEN s."updatedAt" END,
       CASE WHEN s.status = 'REVOKED' THEN '스토어 환불/취소' END
FROM subscription s
WHERE s."deletedAt" IS NULL
  AND s."latestTransactionId" IS NOT NULL
  AND s.status <> 'PENDING'
ON CONFLICT ("transactionId") DO NOTHING;

SELECT id, "userId", platform, "transactionId", amount, "paidAt", "refundedAt"
FROM subscription_payment ORDER BY id;

COMMIT;
