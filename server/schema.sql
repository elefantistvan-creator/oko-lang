-- Okoling szerver adatbázis (D1). Névtelen: eszközazonosító (véletlen) és az IP hash-e, semmi személyes.
CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, dev TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, dev));
CREATE TABLE IF NOT EXISTS ipuse (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, ip));
CREATE TABLE IF NOT EXISTS daily (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS cfg (k TEXT PRIMARY KEY, v TEXT NOT NULL);
-- Mentőkód: a haladás (a böngésző tárolójának Okoling-részei) egy kódhoz kötve. A kód maga a „kulcs” – aki ismeri, betöltheti.
CREATE TABLE IF NOT EXISTS sync (code TEXT PRIMARY KEY, t INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, dev TEXT);
-- a kódok találgatása elleni fék: sikertelen betöltések / nap / IP
CREATE TABLE IF NOT EXISTS syncmiss (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, ip));
