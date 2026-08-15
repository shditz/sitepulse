<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import MetricCards from '$lib/components/MetricCards.svelte';
	import MainChart from '$lib/components/MainChart.svelte';
	import TopPages from '$lib/components/TopPages.svelte';
	import TopReferrers from '$lib/components/TopReferrers.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import ErrorState from '$lib/components/ErrorState.svelte';

	let { data }: { data: PageData } = $props();

	let theme: 'light' | 'dark' = $state('light');

	onMount(() => {
		const saved = localStorage.getItem('sitepulse-theme');
		if (saved === 'dark' || saved === 'light') {
			theme = saved;
		} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
			theme = 'dark';
		}
		document.documentElement.setAttribute('data-theme', theme);
	});

	function toggleTheme() {
		theme = theme === 'light' ? 'dark' : 'light';
		document.documentElement.setAttribute('data-theme', theme);
		localStorage.setItem('sitepulse-theme', theme);
	}
</script>

<div class="dashboard-container">
	{#if data.error}
		<ErrorState message={data.error} />
	{:else if data.dashboard}
		<Header
			dateRange={data.dashboard.dateRange}
			{theme}
			onToggleTheme={toggleTheme}
		/>

		{#if data.dashboard.totalEvents === 0}
			<EmptyState />
		{:else}
			<MetricCards overview={data.dashboard.overview} />

			<MainChart
				timeSeries={data.dashboard.timeSeries}
				{theme}
			/>

			<div class="two-col-grid">
				<TopPages pages={data.dashboard.topPages} />
				<TopReferrers referrers={data.dashboard.topReferrers} />
			</div>
		{/if}

		<footer class="app-footer">
			<div class="footer-left">
				<span class="live-dot"></span>
				<span>Connected to SQLite database</span>
			</div>
			<div class="footer-right">
				<span>SitePulse v0.1.0</span>
			</div>
		</footer>
	{/if}
</div>

<style>
	.app-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 16px;
		margin-top: 8px;
		border-top: 1px solid var(--border-subtle);
		font-size: 12px;
		color: var(--text-muted);
		flex-wrap: wrap;
		gap: 8px;
	}

	.footer-left {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background-color: var(--color-success);
		display: inline-block;
	}
</style>
