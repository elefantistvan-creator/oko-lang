CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, t INTEGER, day TEXT, op TEXT, model TEXT, parent TEXT, prompt TEXT, sec REAL, cost REAL, status TEXT, su TEXT, ru TEXT, url TEXT, err TEXT, meta TEXT);
CREATE INDEX IF NOT EXISTS jobs_day ON jobs(day);
CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY, t INTEGER, type TEXT, data BLOB);
CREATE TABLE IF NOT EXISTS miss(day TEXT, ip TEXT, n INTEGER, PRIMARY KEY(day, ip));

-- melyik munka melyik mappában van; ami nincs itt, az a most folyó munka
CREATE TABLE IF NOT EXISTS mappak(job TEXT PRIMARY KEY, nev TEXT NOT NULL);
