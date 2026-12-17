CREATE TABLE "catalog_observations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"date" date NOT NULL,
	"route" text NOT NULL,
	"facts" jsonb NOT NULL,
	"source" text NOT NULL,
	"source_url" text NOT NULL,
	"as_of" timestamp with time zone NOT NULL,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "catalog_observations" ADD CONSTRAINT "catalog_observations_entity_id_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entities"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "observation_entity_day" ON "catalog_observations" USING btree ("entity_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "observation_route_day" ON "catalog_observations" USING btree ("route","date");