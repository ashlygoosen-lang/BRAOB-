import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN "terms_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "_users_v" ADD COLUMN "version_terms_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "payments" ADD COLUMN "provider" varchar;
  ALTER TABLE "payments" ADD COLUMN "provider_reference" varchar;
  ALTER TABLE "payments" ADD COLUMN "merchant_reference" varchar;
  ALTER TABLE "_payments_v" ADD COLUMN "version_provider" varchar;
  ALTER TABLE "_payments_v" ADD COLUMN "version_provider_reference" varchar;
  ALTER TABLE "_payments_v" ADD COLUMN "version_merchant_reference" varchar;
  CREATE UNIQUE INDEX "payments_provider_reference_idx" ON "payments" USING btree ("provider_reference");
  CREATE INDEX "_payments_v_version_version_provider_reference_idx" ON "_payments_v" USING btree ("version_provider_reference");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "payments_provider_reference_idx";
  DROP INDEX "_payments_v_version_version_provider_reference_idx";
  ALTER TABLE "users" DROP COLUMN "terms_accepted_at";
  ALTER TABLE "_users_v" DROP COLUMN "version_terms_accepted_at";
  ALTER TABLE "payments" DROP COLUMN "provider";
  ALTER TABLE "payments" DROP COLUMN "provider_reference";
  ALTER TABLE "payments" DROP COLUMN "merchant_reference";
  ALTER TABLE "_payments_v" DROP COLUMN "version_provider";
  ALTER TABLE "_payments_v" DROP COLUMN "version_provider_reference";
  ALTER TABLE "_payments_v" DROP COLUMN "version_merchant_reference";`)
}
