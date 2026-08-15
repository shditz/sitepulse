<script lang="ts">
	import type { OverviewMetrics } from '$lib/types';

	interface Props {
		overview: OverviewMetrics;
	}

	let { overview }: Props = $props();

	function getBounceChangeBadge(change: number | null) {
		if (change === null) return null;
		const isGood = change < 0;
		const prefix = change > 0 ? '+' : '';
		return {
			text: `${prefix}${change}%`,
			isPositive: isGood,
			isNeutral: change === 0
		};
	}

	function getStandardChangeBadge(change: number | null) {
		if (change === null) return null;
		const isGood = change > 0;
		const prefix = change > 0 ? '+' : '';
		return {
			text: `${prefix}${change}%`,
			isPositive: isGood,
			isNeutral: change === 0
		};
	}
</script>

<div class="metrics-grid">
	<div class="card metric-card">
		<div class="metric-header">
			<span class="metric-label">Total Visitors</span>
			<span class="metric-icon">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
					<circle cx="9" cy="7" r="4" />
					<path d="M23 21v-2a4 4 0 0 0-3-3.87" />
					<path d="M16 3.13a4 4 0 0 1 0 7.75" />
				</svg>
			</span>
		</div>
		<div class="metric-value">{overview.totalVisitors.formatted}</div>
		<div class="metric-footer">
			{#if overview.totalVisitors.change !== null}
				{@const badge = getStandardChangeBadge(overview.totalVisitors.change)}
				{#if badge}
					<span class="badge" class:badge-success={badge.isPositive} class:badge-danger={!badge.isPositive && !badge.isNeutral} class:badge-neutral={badge.isNeutral}>
						{badge.text}
					</span>
					<span class="comparison-text">vs previous period</span>
				{/if}
			{:else}
				<span class="comparison-text">No prior data</span>
			{/if}
		</div>
	</div>

	<div class="card metric-card">
		<div class="metric-header">
			<span class="metric-label">Page Views</span>
			<span class="metric-icon">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
					<circle cx="12" cy="12" r="3" />
				</svg>
			</span>
		</div>
		<div class="metric-value">{overview.pageViews.formatted}</div>
		<div class="metric-footer">
			{#if overview.pageViews.change !== null}
				{@const badge = getStandardChangeBadge(overview.pageViews.change)}
				{#if badge}
					<span class="badge" class:badge-success={badge.isPositive} class:badge-danger={!badge.isPositive && !badge.isNeutral} class:badge-neutral={badge.isNeutral}>
						{badge.text}
					</span>
					<span class="comparison-text">vs previous period</span>
				{/if}
			{:else}
				<span class="comparison-text">No prior data</span>
			{/if}
		</div>
	</div>

	<div class="card metric-card">
		<div class="metric-header">
			<span class="metric-label">Bounce Rate</span>
			<span class="metric-icon">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
					<polyline points="17 6 23 6 23 12" />
				</svg>
			</span>
		</div>
		<div class="metric-value">{overview.bounceRate.formatted}</div>
		<div class="metric-footer">
			{#if overview.bounceRate.change !== null}
				{@const badge = getBounceChangeBadge(overview.bounceRate.change)}
				{#if badge}
					<span class="badge" class:badge-success={badge.isPositive} class:badge-danger={!badge.isPositive && !badge.isNeutral} class:badge-neutral={badge.isNeutral}>
						{badge.text}
					</span>
					<span class="comparison-text">vs previous period</span>
				{/if}
			{:else}
				<span class="comparison-text">No prior data</span>
			{/if}
		</div>
	</div>

	<div class="card metric-card">
		<div class="metric-header">
			<span class="metric-label">Average Session</span>
			<span class="metric-icon">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="12" cy="12" r="10" />
					<polyline points="12 6 12 12 16 14" />
				</svg>
			</span>
		</div>
		<div class="metric-value">{overview.avgSessionDuration.formatted}</div>
		<div class="metric-footer">
			{#if overview.avgSessionDuration.change !== null}
				{@const badge = getStandardChangeBadge(overview.avgSessionDuration.change)}
				{#if badge}
					<span class="badge" class:badge-success={badge.isPositive} class:badge-danger={!badge.isPositive && !badge.isNeutral} class:badge-neutral={badge.isNeutral}>
						{badge.text}
					</span>
					<span class="comparison-text">vs previous period</span>
				{/if}
			{:else}
				<span class="comparison-text">No prior data</span>
			{/if}
		</div>
	</div>
</div>

<style>
	.metrics-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;
	}

	@media (max-width: 1024px) {
		.metrics-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 500px) {
		.metrics-grid {
			grid-template-columns: 1fr;
		}
	}

	.metric-card {
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.metric-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.metric-label {
		font-size: 13px;
		font-weight: 500;
		color: var(--text-secondary);
	}

	.metric-icon {
		color: var(--text-muted);
	}

	.metric-value {
		font-size: 28px;
		font-weight: 700;
		color: var(--text-primary);
		letter-spacing: -0.03em;
		line-height: 1.1;
		margin: 4px 0;
	}

	.metric-footer {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
	}

	.comparison-text {
		color: var(--text-muted);
		font-size: 11px;
	}
</style>
