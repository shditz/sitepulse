import Database from 'better-sqlite3';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

let dbInstance: Database.Database | null = null;

export function getDatabase(): Database.Database {
	if (dbInstance) {
		return dbInstance;
	}

	const dbPath = process.env.DATABASE_PATH || resolve('data', 'sitepulse.db');
	const dir = dirname(dbPath);
	if (!existsSync(dir)) {
		mkdirSync(dir, { recursive: true });
	}

	dbInstance = new Database(dbPath);
	dbInstance.pragma('journal_mode = WAL');
	dbInstance.pragma('synchronous = NORMAL');

	initSchema(dbInstance);

	return dbInstance;
}

function initSchema(db: Database.Database): void {
	db.exec(`
		CREATE TABLE IF NOT EXISTS events (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			type TEXT NOT NULL,
			path TEXT NOT NULL,
			visitor_id TEXT NOT NULL,
			referrer TEXT,
			created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
		);

		CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
		CREATE INDEX IF NOT EXISTS idx_events_visitor_created ON events(visitor_id, created_at);
		CREATE INDEX IF NOT EXISTS idx_events_type_created ON events(type, created_at);
		CREATE INDEX IF NOT EXISTS idx_events_path ON events(path);
	`);
}
