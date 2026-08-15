import { getDatabase } from './db';

const PAGES = [
	{ path: '/', weight: 40 },
	{ path: '/docs', weight: 18 },
	{ path: '/docs/getting-started', weight: 12 },
	{ path: '/pricing', weight: 10 },
	{ path: '/blog/v1-release', weight: 8 },
	{ path: '/features', weight: 6 },
	{ path: '/changelog', weight: 4 },
	{ path: '/contact', weight: 2 }
];

const REFERRERS = [
	{ ref: null, weight: 35 },
	{ ref: 'https://google.com/search?q=sitepulse', weight: 25 },
	{ ref: 'https://github.com/sitepulse/analytics', weight: 15 },
	{ ref: 'https://news.ycombinator.com/item?id=40129', weight: 10 },
	{ ref: 'https://x.com/tech_digest/status/1892', weight: 8 },
	{ ref: 'https://linkedin.com/feed/update/urn:li', weight: 4 },
	{ ref: 'https://reddit.com/r/webdev', weight: 3 }
];

function pickWeighted<T extends { weight: number }>(items: T[]): T {
	const total = items.reduce((acc, i) => acc + i.weight, 0);
	let r = Math.random() * total;
	for (const item of items) {
		if (r < item.weight) return item;
		r -= item.weight;
	}
	return items[0];
}

export function seedDatabase(cleanFirst = false): void {
	const db = getDatabase();

	if (cleanFirst) {
		db.exec('DELETE FROM events;');
	}

	const insertStmt = db.prepare(`
		INSERT INTO events (type, path, visitor_id, referrer, created_at)
		VALUES (?, ?, ?, ?, ?)
	`);

	const now = new Date();
	const daysToGenerate = 45;
	const events: Array<{ type: string; path: string; visitor_id: string; referrer: string | null; created_at: string }> = [];

	let visitorCounter = 1000;

	for (let dayOffset = daysToGenerate; dayOffset >= 0; dayOffset--) {
		const date = new Date(now.getTime() - dayOffset * 24 * 60 * 60 * 1000);
		const dayOfWeek = date.getUTCDay();
		const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

		const baseSessions = isWeekend ? 15 + Math.floor(Math.random() * 10) : 35 + Math.floor(Math.random() * 25);

		for (let s = 0; s < baseSessions; s++) {
			visitorCounter++;
			const isReturning = Math.random() < 0.25;
			const visitorId = isReturning ? `usr_${1000 + Math.floor(Math.random() * (visitorCounter - 1000))}` : `usr_${visitorCounter}`;

			const hour = Math.floor(Math.random() * 24);
			const minute = Math.floor(Math.random() * 60);
			const second = Math.floor(Math.random() * 60);
			let sessionTime = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour, minute, second));

			const initialReferrer = pickWeighted(REFERRERS).ref;
			const firstPage = pickWeighted(PAGES).path;

			events.push({
				type: 'page_view',
				path: firstPage,
				visitor_id: visitorId,
				referrer: initialReferrer,
				created_at: sessionTime.toISOString().replace('T', ' ').slice(0, 19)
			});

			const isBounce = Math.random() < 0.45;
			if (!isBounce) {
				const pagesInSession = 1 + Math.floor(Math.random() * 4);
				for (let p = 0; p < pagesInSession; p++) {
					const deltaSec = 15 + Math.floor(Math.random() * 180);
					sessionTime = new Date(sessionTime.getTime() + deltaSec * 1000);
					const nextPage = pickWeighted(PAGES).path;

					events.push({
						type: 'page_view',
						path: nextPage,
						visitor_id: visitorId,
						referrer: null,
						created_at: sessionTime.toISOString().replace('T', ' ').slice(0, 19)
					});
				}
			}
		}
	}

	const insertMany = db.transaction((rows: typeof events) => {
		for (const row of rows) {
			insertStmt.run(row.type, row.path, row.visitor_id, row.referrer, row.created_at);
		}
	});

	insertMany(events);
}

if (process.argv[1] && process.argv[1].includes('seed')) {
	seedDatabase(true);
}
