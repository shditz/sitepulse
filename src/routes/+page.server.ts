import type { PageServerLoad } from './$types';
import { getDashboardData } from '$lib/server/analytics';

export const load: PageServerLoad = async ({ url }) => {
	const range = url.searchParams.get('range') || '30d';
	const from = url.searchParams.get('from') || undefined;
	const to = url.searchParams.get('to') || undefined;

	try {
		const dashboard = getDashboardData(range, from, to);
		return { dashboard, error: null };
	} catch {
		return {
			dashboard: null,
			error: 'Unable to load analytics data from database.'
		};
	}
};
