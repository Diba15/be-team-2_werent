-- AlterTable
ALTER TABLE "products"
  ADD COLUMN "rating_avg" DECIMAL(2,1) NOT NULL DEFAULT 0,
  ADD COLUMN "review_count" INTEGER NOT NULL DEFAULT 0;

-- Backfill cached rating_avg and review_count from existing reviews
UPDATE "products" p
SET
  "rating_avg" = sub.avg_rating,
  "review_count" = sub.cnt
FROM (
  SELECT
    "product_id",
    ROUND(AVG("rating")::numeric, 1) AS avg_rating,
    COUNT(*)::int AS cnt
  FROM "reviews"
  GROUP BY "product_id"
) sub
WHERE p."id" = sub."product_id";
