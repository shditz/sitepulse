import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import { formatDuration, formatNumber, formatPercentage, normalizeReferrer } from '../src/lib/utils';

describe('SitePulse Utility Functions', () => {
	describe('formatDuration', () => {
		it('formats zero seconds as 00:00', () => {
			expect(formatDuration(0)).toBe('00:00');
		});

		it('formats seconds under one minute', () => {
			expect(formatDuration(42)).toBe('00:42');
		});

		it('formats exact minutes', () => {
			expect(formatDuration(180)).toBe('03:00');
		});

		it('formats minutes and seconds', () => {
			expect(formatDuration(222)).toBe('03:42');
		});

		it('formats hours, minutes, and seconds', () => {
			expect(formatDuration(5077)).toBe('01:24:37');
		});

		it('handles negative and NaN values gracefully', () => {
			expect(formatDuration(-15)).toBe('00:00');
			expect(formatDuration(NaN)).toBe('00:00');
		});
	});

	describe('formatPercentage', () => {
		it('formats standard percentages with one decimal place', () => {
			expect(formatPercentage(42.123)).toBe('42.1%');
			expect(formatPercentage(66.666)).toBe('66.7%');
		});

		it('formats 0 and 100 correctly', () => {
			expect(formatPercentage(0)).toBe('0%');
			expect(formatPercentage(100)).toBe('100%');
		});

		it('handles NaN gracefully', () => {
			expect(formatPercentage(NaN)).toBe('0%');
		});
	});

	describe('formatNumber', () => {
		it('formats large numbers with commas', () => {
			expect(formatNumber(12492)).toBe('12,492');
			expect(formatNumber(1000000)).toBe('1,000,000');
		});

		it('formats zero and small numbers', () => {
			expect(formatNumber(0)).toBe('0');
			expect(formatNumber(7)).toBe('7');
		});
	});

	describe('normalizeReferrer', () => {
		it('normalizes null, undefined, or empty values to Direct', () => {
			expect(normalizeReferrer(null)).toBe('Direct');
			expect(normalizeReferrer(undefined)).toBe('Direct');
			expect(normalizeReferrer('')).toBe('Direct');
			expect(normalizeReferrer('   ')).toBe('Direct');
		});

		it('normalizes major search engines and social platforms', () => {
			expect(normalizeReferrer('https://www.google.com/search?q=sitepulse')).toBe('google.com');
			expect(normalizeReferrer('http://google.com/')).toBe('google.com');
			expect(normalizeReferrer('https://github.com/shditz/sitepulse')).toBe('github.com');
			expect(normalizeReferrer('https://t.co/xyz123')).toBe('x.com');
			expect(normalizeReferrer('https://twitter.com/dev')).toBe('x.com');
			expect(normalizeReferrer('https://news.ycombinator.com/item?id=123')).toBe('news.ycombinator.com');
		});

		it('preserves clean subdomains', () => {
			expect(normalizeReferrer('https://blog.example.com/posts/1')).toBe('blog.example.com');
		});
	});
});

describe('SitePulse Sessionization & Window Functions', () => {
	it('calculates sessions, bounce rate, and duration accurately according to Section 44 specification', () => {
		const db = new Database(':memory:');
		db.exec(`
			CREATE TABLE events (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				type TEXT NOT NULL,
				path TEXT NOT NULL,
				visitor_id TEXT NOT NULL,
				referrer TEXT,
				created_at TEXT NOT NULL
			);
		`);

		const insert = db.prepare(`
			INSERT INTO events (type, path, visitor_id, referrer, created_at)
			VALUES (?, ?, ?, ?, ?)
		`);

		// Section 44 test dataset
		insert.run('page_view', '/', 'Visitor_A', null, '2026-08-15 10:00:00');
		insert.run('page_view', '/anime', 'Visitor_A', null, '2026-08-15 10:05:00');
		insert.run('page_view', '/', 'Visitor_B', null, '2026-08-15 11:00:00');
		insert.run('page_view', '/news', 'Visitor_A', null, '2026-08-15 12:00:00');

		const from = '2026-08-15 00:00:00';
		const to = '2026-08-15 23:59:59';

		const visitorRow = db.prepare(`
			SELECT COUNT(DISTINCT visitor_id) as total_visitors, COUNT(*) as page_views
			FROM events
			WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
		`).get(from, to) as { total_visitors: number; page_views: number };

		const sessionRow = db.prepare(`
			WITH ordered_events AS (
				SELECT 
					id,
					visitor_id,
					created_at,
					CAST(strftime('%s', created_at) AS INTEGER) as ts,
					LAG(CAST(strftime('%s', created_at) AS INTEGER)) OVER (
						PARTITION BY visitor_id 
						ORDER BY created_at ASC, id ASC
					) as prev_ts
				FROM events
				WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
			),
			session_flags AS (
				SELECT 
					id,
					visitor_id,
					created_at,
					ts,
					CASE 
						WHEN prev_ts IS NULL OR (ts - prev_ts) > 1800 THEN 1 
						ELSE 0 
					END as is_new_session
				FROM ordered_events
			),
			session_numbered AS (
				SELECT 
					id,
					visitor_id,
					created_at,
					ts,
					SUM(is_new_session) OVER (
						PARTITION BY visitor_id 
						ORDER BY created_at ASC, id ASC
						ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
					) as session_num
				FROM session_flags
			),
			sessions AS (
				SELECT 
					visitor_id,
					session_num,
					COUNT(*) as views_count,
					(MAX(ts) - MIN(ts)) as duration_seconds
				FROM session_numbered
				GROUP BY visitor_id, session_num
			)
			SELECT 
				COUNT(*) as total_sessions,
				COALESCE(SUM(CASE WHEN views_count = 1 THEN 1 ELSE 0 END), 0) as bounce_sessions,
				COALESCE(AVG(duration_seconds), 0) as avg_duration_seconds
			FROM sessions;
		`).get(from, to) as { total_sessions: number; bounce_sessions: number; avg_duration_seconds: number };

		const bounceRate = (sessionRow.bounce_sessions / sessionRow.total_sessions) * 100;

		expect(visitorRow.total_visitors).toBe(2);
		expect(visitorRow.page_views).toBe(4);
		expect(sessionRow.total_sessions).toBe(3);
		expect(sessionRow.bounce_sessions).toBe(2);
		expect(Math.round(bounceRate * 10) / 10).toBe(66.7);
		expect(formatDuration(sessionRow.avg_duration_seconds)).toBe('01:40');
	});

	it('handles empty database edge cases gracefully', () => {
		const db = new Database(':memory:');
		db.exec(`
			CREATE TABLE events (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				type TEXT NOT NULL,
				path TEXT NOT NULL,
				visitor_id TEXT NOT NULL,
				referrer TEXT,
				created_at TEXT NOT NULL
			);
		`);

		const from = '2026-08-15 00:00:00';
		const to = '2026-08-15 23:59:59';

		const visitorRow = db.prepare(`
			SELECT COUNT(DISTINCT visitor_id) as total_visitors, COUNT(*) as page_views
			FROM events
			WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
		`).get(from, to) as { total_visitors: number; page_views: number };

		expect(visitorRow.total_visitors).toBe(0);
		expect(visitorRow.page_views).toBe(0);
	});
});
