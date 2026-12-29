-- Official broadcasters in Indonesia, copied from DB Tontonan every night.
CREATE TABLE broadcasters (
  mal_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  -- NULL while the broadcaster is only expected.
  url TEXT,
  -- For example "2026-fall". A season is always replaced as a whole.
  season TEXT NOT NULL,
  PRIMARY KEY (mal_id, name)
) STRICT, WITHOUT ROWID;

CREATE INDEX broadcasters_season ON broadcasters (season);
