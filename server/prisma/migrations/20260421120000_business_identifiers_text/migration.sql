-- Convert business identifier columns to text so long and alphanumeric values are supported.
ALTER TABLE "Business" ALTER COLUMN "nif" TYPE TEXT USING "nif"::text;
ALTER TABLE "Business" ALTER COLUMN "nis" TYPE TEXT USING "nis"::text;
