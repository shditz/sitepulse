import { getDatabase } from './db';
import { formatNumber, formatDuration, formatPercentage, normalizeReferrer } from '$lib/utils';
import type {
	DashboardData,
	DatePreset,
	DateRange,
	MetricValue,
	OverviewMetrics,
	ReferrerItem,
	TimeSeriesPoint,
	TopPageItem
} from '$lib/types';

interface QueryPeriod {
	from: string;
	to: string;
	prevFrom: string;
	prevTo: string;
	preset: DatePreset;
	label: string;
}

function formatDateISO(d: Date): string {
	return d.toISOString().replace('T', ' ').slice(0, 19);
}

function toLocalDateString(d: Date): string {
	return d.toISOString().slice(0, 10);
}

function parseValidDate(str?: string): Date | null {
	if (!str || typeof str !== 'string') return null;
	const trimmed = str.trim();
	if (!/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return null;
	const d = new Date(trimmed.length === 10 ? trimmed + 'T00:00:00Z' : trimmed);
	return isNaN(d.getTime()) ? null : d;
}

export function resolvePeriod(
	presetParam?: string,
	customFromParam?: string,
	customToParam?: string
): QueryPeriod {
	const now = new Date();
	const preset = (presetParam as DatePreset) || '30d';

	let fromDate: Date;
	let toDate: Date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59));
	let label = 'Last 30 days';

	switch (preset) {
		case 'today': {
			fromDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));
			label = 'Today';
			break;
		}
		case 'yesterday': {
			const y = new Date(now.getTime() - 24 * 60 * 60 * 1000);
			fromDate = new Date(Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate(), 0, 0, 0));
			toDate = new Date(Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate(), 23, 59, 59));
			label = 'Yesterday';
			break;
		}
		case '7d': {
			fromDate = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
			fromDate = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), fromDate.getUTCDate(), 0, 0, 0));
			label = 'Last 7 days';
			break;
		}
		case 'month': {
			fromDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
			label = 'This month';
			break;
		}
		case 'custom': {
			let parsedFrom = parseValidDate(customFromParam);
			let parsedTo = parseValidDate(customToParam);

			if (!parsedFrom && !parsedTo) {
				parsedFrom = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
				parsedTo = now;
			} else if (!parsedFrom && parsedTo) {
				parsedFrom = new Date(parsedTo.getTime() - 29 * 24 * 60 * 60 * 1000);
			} else if (parsedFrom && !parsedTo) {
				parsedTo = now;
			}

			let f = parsedFrom!;
			let t = parsedTo!;

			if (f > t) {
				const temp = f;
				f = t;
				t = temp;
			}

			fromDate = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate(), 0, 0, 0));
			toDate = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 23, 59, 59));
			label = `${toLocalDateString(fromDate)} to ${toLocalDateString(toDate)}`;
			break;
		}
		case '30d':
		default: {
			fromDate = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
			fromDate = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), fromDate.getUTCDate(), 0, 0, 0));
			label = 'Last 30 days';
			break;
		}
	}

	const durationMs = toDate.getTime() - fromDate.getTime();
	const prevToDate = new Date(fromDate.getTime() - 1000);
	const prevFromDate = new Date(prevToDate.getTime() - durationMs);

	return {
		from: formatDateISO(fromDate),
		to: formatDateISO(toDate),
		prevFrom: formatDateISO(prevFromDate),
		prevTo: formatDateISO(prevToDate),
		preset: preset === 'today' || preset === 'yesterday' || preset === '7d' || preset === '30d' || preset === 'month' || preset === 'custom' ? preset : '30d',
		label
	};
}

interface RawPeriodStats {
	totalVisitors: number;
	pageViews: number;
	totalSessions: number;
	bounceSessions: number;
	avgDurationSeconds: number;
}

function queryPeriodStats(from: string, to: string): RawPeriodStats {
	const db = getDatabase();

	const visitorRow = db.prepare(`
		SELECT COUNT(DISTINCT visitor_id) as total_visitors, COUNT(*) as page_views
		FROM events
		WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
	`).get(from, to) as { total_visitors: number; page_views: number } | undefined;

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
	`).get(from, to) as { total_sessions: number; bounce_sessions: number; avg_duration_seconds: number } | undefined;

	return {
		totalVisitors: visitorRow?.total_visitors || 0,
		pageViews: visitorRow?.page_views || 0,
		totalSessions: sessionRow?.total_sessions || 0,
		bounceSessions: sessionRow?.bounce_sessions || 0,
		avgDurationSeconds: sessionRow?.avg_duration_seconds || 0
	};
}

function calculateChange(current: number, previous: number): number | null {
	if (previous <= 0) return null;
	return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function getOverviewMetrics(period: QueryPeriod): OverviewMetrics {
	const current = queryPeriodStats(period.from, period.to);
	const previous = queryPeriodStats(period.prevFrom, period.prevTo);

	const curBounceRate = current.totalSessions > 0 ? (current.bounceSessions / current.totalSessions) * 100 : 0;
	const prevBounceRate = previous.totalSessions > 0 ? (previous.bounceSessions / previous.totalSessions) * 100 : 0;

	return {
		totalVisitors: {
			value: current.totalVisitors,
			formatted: formatNumber(current.totalVisitors),
			change: calculateChange(current.totalVisitors, previous.totalVisitors)
		},
		pageViews: {
			value: current.pageViews,
			formatted: formatNumber(current.pageViews),
			change: calculateChange(current.pageViews, previous.pageViews)
		},
		bounceRate: {
			value: curBounceRate,
			formatted: formatPercentage(curBounceRate),
			change: previous.totalSessions > 0 ? Math.round((curBounceRate - prevBounceRate) * 10) / 10 : null
		},
		avgSessionDuration: {
			value: current.avgDurationSeconds,
			formatted: formatDuration(current.avgDurationSeconds),
			change: calculateChange(current.avgDurationSeconds, previous.avgDurationSeconds)
		}
	};
}

export function getTimeSeries(period: QueryPeriod): TimeSeriesPoint[] {
	const db = getDatabase();
	const isSingleDay = period.preset === 'today' || period.preset === 'yesterday' || period.from.slice(0, 10) === period.to.slice(0, 10);

	if (isSingleDay) {
		const rows = db.prepare(`
			SELECT 
				strftime('%Y-%m-%d %H:00', created_at) as time_key,
				COUNT(DISTINCT visitor_id) as visitors,
				COUNT(*) as views
			FROM events
			WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
			GROUP BY time_key
			ORDER BY time_key ASC
		`).all(period.from, period.to) as Array<{ time_key: string; visitors: number; views: number }>;

		const map = new Map<string, { visitors: number; views: number }>();
		for (const r of rows) {
			map.set(r.time_key, { visitors: r.visitors, views: r.views });
		}

		const startDate = new Date(period.from.replace(' ', 'T') + 'Z');
		const points: TimeSeriesPoint[] = [];

		for (let h = 0; h < 24; h++) {
			const d = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate(), h, 0, 0));
			const key = `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 13)}:00`;
			const label = `${d.toISOString().slice(11, 13)}:00`;
			const entry = map.get(key) || { visitors: 0, views: 0 };
			points.push({
				date: key,
				label,
				visitors: entry.visitors,
				views: entry.views
			});
		}
		return points;
	}

	const rows = db.prepare(`
		SELECT 
			strftime('%Y-%m-%d', created_at) as date_key,
			COUNT(DISTINCT visitor_id) as visitors,
			COUNT(*) as views
		FROM events
		WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
		GROUP BY date_key
		ORDER BY date_key ASC
	`).all(period.from, period.to) as Array<{ date_key: string; visitors: number; views: number }>;

	const map = new Map<string, { visitors: number; views: number }>();
	for (const r of rows) {
		map.set(r.date_key, { visitors: r.visitors, views: r.views });
	}

	const fromDate = new Date(period.from.slice(0, 10) + 'T00:00:00Z');
	const toDate = new Date(period.to.slice(0, 10) + 'T00:00:00Z');
	const points: TimeSeriesPoint[] = [];
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	const cursor = new Date(fromDate);
	while (cursor <= toDate) {
		const key = cursor.toISOString().slice(0, 10);
		const month = months[cursor.getUTCMonth()];
		const day = cursor.getUTCDate();
		const label = `${month} ${day}`;
		const entry = map.get(key) || { visitors: 0, views: 0 };

		points.push({
			date: key,
			label,
			visitors: entry.visitors,
			views: entry.views
		});

		cursor.setUTCDate(cursor.getUTCDate() + 1);
	}

	return points;
}

export function getTopPages(from: string, to: string, totalPageViews: number): TopPageItem[] {
	const db = getDatabase();
	const rows = db.prepare(`
		SELECT path, COUNT(*) as views
		FROM events
		WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
		GROUP BY path
		ORDER BY views DESC
		LIMIT 10
	`).all(from, to) as Array<{ path: string; views: number }>;

	return rows.map((r) => ({
		path: r.path,
		views: r.views,
		share: totalPageViews > 0 ? Math.round((r.views / totalPageViews) * 1000) / 10 : 0
	}));
}

export function getTopReferrers(from: string, to: string, totalPageViews: number): ReferrerItem[] {
	const db = getDatabase();
	const rows = db.prepare(`
		SELECT referrer, COUNT(*) as views
		FROM events
		WHERE type = 'page_view' AND created_at >= ? AND created_at <= ?
		GROUP BY referrer
	`).all(from, to) as Array<{ referrer: string | null; views: number }>;

	const normalizedMap = new Map<string, number>();
	for (const r of rows) {
		const normalized = normalizeReferrer(r.referrer);
		normalizedMap.set(normalized, (normalizedMap.get(normalized) || 0) + r.views);
	}

	const sorted = Array.from(normalizedMap.entries())
		.map(([referrer, views]) => ({
			referrer,
			views,
			share: totalPageViews > 0 ? Math.round((views / totalPageViews) * 1000) / 10 : 0
		}))
		.sort((a, b) => b.views - a.views)
		.slice(0, 10);

	return sorted;
}

export function getDashboardData(
	presetParam?: string,
	customFromParam?: string,
	customToParam?: string
): DashboardData {
	const db = getDatabase();
	const totalEventsRow = db.prepare('SELECT COUNT(*) as count FROM events').get() as { count: number };
	const totalEvents = totalEventsRow?.count || 0;

	const period = resolvePeriod(presetParam, customFromParam, customToParam);
	const overview = getOverviewMetrics(period);
	const timeSeries = getTimeSeries(period);
	const topPages = getTopPages(period.from, period.to, overview.pageViews.value);
	const topReferrers = getTopReferrers(period.from, period.to, overview.pageViews.value);

	return {
		dateRange: {
			preset: period.preset,
			from: period.from.slice(0, 10),
			to: period.to.slice(0, 10),
			label: period.label
		},
		overview,
		timeSeries,
		topPages,
		topReferrers,
		totalEvents
	};
}
