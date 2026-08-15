export type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'custom';

export interface DateRange {
	preset: DatePreset;
	from: string;
	to: string;
	label: string;
}

export interface MetricValue {
	value: number;
	formatted: string;
	change: number | null;
}

export interface OverviewMetrics {
	totalVisitors: MetricValue;
	pageViews: MetricValue;
	bounceRate: MetricValue;
	avgSessionDuration: MetricValue;
}

export interface TimeSeriesPoint {
	date: string;
	label: string;
	visitors: number;
	views: number;
}

export interface TopPageItem {
	path: string;
	views: number;
	share: number;
}

export interface ReferrerItem {
	referrer: string;
	views: number;
	share: number;
}

export interface DashboardData {
	dateRange: DateRange;
	overview: OverviewMetrics;
	timeSeries: TimeSeriesPoint[];
	topPages: TopPageItem[];
	topReferrers: ReferrerItem[];
	totalEvents: number;
}

export interface IngestEventPayload {
	type?: string;
	path?: string;
	visitor_id?: string;
	referrer?: string | null;
}
