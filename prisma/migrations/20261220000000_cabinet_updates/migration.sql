-- Additive, non-destructive migration for cabinet updates.
-- Review and run manually against production AFTER taking a DB backup.

ALTER TABLE "btw_kepengurusan"
  ADD COLUMN IF NOT EXISTS "visi" TEXT,
  ADD COLUMN IF NOT EXISTS "misi" TEXT,
  ADD COLUMN IF NOT EXISTS "foto_bersama" TEXT;

ALTER TABLE "btw_divisi"
  ADD COLUMN IF NOT EXISTS "foto_divisi" TEXT,
  ADD COLUMN IF NOT EXISTS "id_btw" INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'btw_divisi_id_btw_fkey'
  ) THEN
    ALTER TABLE "btw_divisi"
      ADD CONSTRAINT "btw_divisi_id_btw_fkey"
      FOREIGN KEY ("id_btw") REFERENCES "btw_kepengurusan"("id_btw")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill foto_divisi and id_btw from legacy divisi_galeri (latest entry per divisi)
UPDATE "btw_divisi" d
SET
  "foto_divisi" = COALESCE(d."foto_divisi", g."foto_divisi"),
  "id_btw" = COALESCE(d."id_btw", g."id_btw")
FROM (
  SELECT DISTINCT ON ("id_divisi") "id_divisi", "id_btw", "foto_divisi"
  FROM "divisi_galeri"
  ORDER BY "id_divisi", "id_fotoDiv" DESC
) g
WHERE d."id_divisi" = g."id_divisi";
