CREATE TABLE IF NOT EXISTS "portfolio_state" (
  "key" text PRIMARY KEY NOT NULL,
  "value" jsonb NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "portfolio_assets" (
  "key" text PRIMARY KEY NOT NULL,
  "content_type" text NOT NULL,
  "data" bytea NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
