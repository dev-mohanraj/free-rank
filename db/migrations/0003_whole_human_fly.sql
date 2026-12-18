CREATE TABLE "refresh_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone,
	"status" text NOT NULL,
	"summary" jsonb,
	"pricing" jsonb,
	"discovery" jsonb,
	CONSTRAINT "refresh_status" CHECK ("refresh_runs"."status" in ('running','failed','empty','success','skipped'))
);
--> statement-breakpoint
CREATE INDEX "refresh_runs_started" ON "refresh_runs" USING btree ("started_at");