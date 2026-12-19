import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export function openDb() {
  const file = path.resolve(process.env.DB_PATH || './data/research.sqlite');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(`CREATE TABLE IF NOT EXISTS posts (
    platform TEXT NOT NULL, post_id TEXT NOT NULL, published_at TEXT NOT NULL,
    collected_at TEXT NOT NULL, content TEXT NOT NULL, source_url TEXT NOT NULL,
    language TEXT, topic TEXT, reply_to TEXT, engagement TEXT NOT NULL,
    classification TEXT, confidence REAL,
    PRIMARY KEY(platform, post_id)
  ); CREATE INDEX IF NOT EXISTS idx_posts_topic ON posts(topic);
  CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(published_at);`);
  return db;
}
export function upsert(db, record) {
  db.prepare(`INSERT INTO posts (platform,post_id,published_at,collected_at,content,source_url,language,topic,reply_to,engagement,classification,confidence)
  VALUES (@platform,@post_id,@published_at,@collected_at,@content,@source_url,@language,@topic,@reply_to,@engagement,@classification,@confidence)
  ON CONFLICT(platform,post_id) DO UPDATE SET published_at=excluded.published_at,collected_at=excluded.collected_at,
  content=excluded.content,source_url=excluded.source_url,language=excluded.language,topic=excluded.topic,
  reply_to=excluded.reply_to,engagement=excluded.engagement,classification=excluded.classification,confidence=excluded.confidence`).run(record);
}
