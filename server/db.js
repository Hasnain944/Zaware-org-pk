import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
const dataDir = path.resolve(process.env.DATA_DIR || "server/data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "zaware.sqlite"));
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS admins (
 id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pages (
 slug TEXT PRIMARY KEY, title TEXT NOT NULL, html TEXT NOT NULL,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS enquiries (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL,
 topic TEXT NOT NULL, message TEXT NOT NULL, status TEXT DEFAULT 'New',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS items (
 id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL,
 title TEXT NOT NULL, subtitle TEXT DEFAULT '', description TEXT DEFAULT '',
 url TEXT DEFAULT '', category TEXT DEFAULT '', image TEXT DEFAULT '',
 published INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
CREATE TABLE IF NOT EXISTS categories (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 type TEXT NOT NULL,
 name TEXT NOT NULL COLLATE NOCASE,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(type,name)
);
CREATE INDEX IF NOT EXISTS idx_categories_type ON categories(type);
`);
db.prepare(`INSERT OR IGNORE INTO categories(type,name)
 SELECT type, TRIM(category) FROM items WHERE TRIM(COALESCE(category,'')) <> ''`).run();
export default db;