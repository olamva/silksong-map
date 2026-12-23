CREATE TABLE sessions (
  token text PRIMARY KEY,
  account text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE saves (
  account text PRIMARY KEY,
  data jsonb NOT NULL
);
