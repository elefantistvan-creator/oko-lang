-- Okoling szerver adatbázis (D1). Névtelen: eszközazonosító (véletlen) és az IP hash-e, semmi személyes.
CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, dev TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, dev));
CREATE TABLE IF NOT EXISTS ipuse (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, ip));
CREATE TABLE IF NOT EXISTS daily (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS cfg (k TEXT PRIMARY KEY, v TEXT NOT NULL);
-- Mentőkód: a haladás (a böngésző tárolójának Okoling-részei) egy kódhoz kötve. A kód maga a „kulcs” – aki ismeri, betöltheti.
CREATE TABLE IF NOT EXISTS sync (code TEXT PRIMARY KEY, t INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, dev TEXT);
-- a kódok találgatása elleni fék: sikertelen betöltések / nap / IP
CREATE TABLE IF NOT EXISTS syncmiss (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, ip));
-- Promókódok: egyszer használhatók (egy ember, egy kód). days = hány nap prémium; 0 = korlátlan (amíg vissza nem vonod).
CREATE TABLE IF NOT EXISTS promo (code TEXT PRIMARY KEY, days INTEGER NOT NULL, note TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, used_by TEXT, used_at INTEGER, revoked INTEGER NOT NULL DEFAULT 0);
-- A szerver nyilvántartása arról, kinek jár prémium. until: ms időbélyeg; -1 = korlátlan. src = a promókód.
CREATE TABLE IF NOT EXISTS prem (dev TEXT PRIMARY KEY, until INTEGER NOT NULL, src TEXT);
-- Visszajelzések: az eredeti szöveg és magyar fordítása (a szerver fordítja beérkezéskor)
CREATE TABLE IF NOT EXISTS fb (id TEXT PRIMARY KEY, dev TEXT NOT NULL, t INTEGER NOT NULL, kind TEXT, cat TEXT, lang TEXT, tgt TEXT, sub INTEGER, text TEXT NOT NULL, hu TEXT, country TEXT, got INTEGER NOT NULL);
-- Névtelen eseménynapló: ki (véletlen eszközazonosító), mikor, mit (rövid név + kis adat), honnan (ország)
CREATE TABLE IF NOT EXISTS ev (day TEXT NOT NULL, dev TEXT NOT NULL, t INTEGER NOT NULL, e TEXT NOT NULL, p TEXT, country TEXT);
CREATE INDEX IF NOT EXISTS ev_day ON ev(day, e);
-- Tesztelő eszközök: csak ezeken látszik az Okolingban a Tesztpult, a teszt-kapcsolók és a hangulat-rendszer (az admin app jelöli ki, mentőkóddal)
CREATE TABLE IF NOT EXISTS testers (dev TEXT PRIMARY KEY, note TEXT NOT NULL DEFAULT '', added INTEGER NOT NULL);
-- Párosítás (asztali gép ↔ telefon): a gép kér egy tokent (QR) és egy rövid kódot; a telefon beolvassa, és hozzáköti a mentőkódját. 10 percig él.
CREATE TABLE IF NOT EXISTS pair (token TEXT PRIMARY KEY, short TEXT NOT NULL, created INTEGER NOT NULL, code TEXT);
CREATE INDEX IF NOT EXISTS pair_short ON pair(short);
