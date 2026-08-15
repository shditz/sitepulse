<script lang="ts">
	import { onMount } from 'svelte';
	import {
		Chart,
		LineController,
		LineElement,
		PointElement,
		LinearScale,
		CategoryScale,
		Filler,
		Tooltip,
		Legend
	} from 'chart.js';
	import type { TimeSeriesPoint } from '$lib/types';

	Chart.register(
		LineController,
		LineElement,
		PointElement,
		LinearScale,
		CategoryScale,
		Filler,
		Tooltip,
		Legend
	);

	interface Props {
		timeSeries: TimeSeriesPoint[];
		theme: 'light' | 'dark';
	}

	let { timeSeries, theme }: Props = $props();

	let canvasEl: HTMLCanvasElement | null = $state(null);
	let chartInstance: Chart | null = null;
	let activeMetric: 'all' | 'visitors' | 'views' = $state('all');

	function updateChart() {
		if (!canvasEl) return;

		const isDark = theme === 'dark';
		const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
		const textColor = isDark ? '#9ca3af' : '#64748b';
		const tooltipBg = isDark ? '#1f2937' : '#0f172a';

		const labels = timeSeries.map((d) => d.label);
		const visitorsData = timeSeries.map((d) => d.visitors);
		const viewsData = timeSeries.map((d) => d.views);

		const datasets: any[] = [];

		if (activeMetric === 'all' || activeMetric === 'views') {
			datasets.push({
				label: 'Page Views',
				data: viewsData,
				borderColor: '#3b82f6',
				backgroundColor: isDark ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.08)',
				borderWidth: 2,
				fill: true,
				tension: 0.3,
				pointRadius: timeSeries.length > 31 ? 0 : 3,
				pointHoverRadius: 5,
				pointBackgroundColor: '#3b82f6',
				pointBorderColor: isDark ? '#111827' : '#ffffff',
				pointBorderWidth: 2
			});
		}

		if (activeMetric === 'all' || activeMetric === 'visitors') {
			datasets.push({
				label: 'Unique Visitors',
				data: visitorsData,
				borderColor: '#10b981',
				backgroundColor: isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.08)',
				borderWidth: 2,
				fill: true,
				tension: 0.3,
				pointRadius: timeSeries.length > 31 ? 0 : 3,
				pointHoverRadius: 5,
				pointBackgroundColor: '#10b981',
				pointBorderColor: isDark ? '#111827' : '#ffffff',
				pointBorderWidth: 2
			});
		}

		if (chartInstance) {
			chartInstance.data.labels = labels;
			chartInstance.data.datasets = datasets;
			if (chartInstance.options.scales?.x?.grid) {
				chartInstance.options.scales.x.grid.color = gridColor;
				chartInstance.options.scales.x.ticks = { ...chartInstance.options.scales.x.ticks, color: textColor };
			}
			if (chartInstance.options.scales?.y?.grid) {
				chartInstance.options.scales.y.grid.color = gridColor;
				chartInstance.options.scales.y.ticks = { ...chartInstance.options.scales.y.ticks, color: textColor };
			}
			chartInstance.update();
			return;
		}

		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		chartInstance = new Chart(ctx, {
			type: 'line',
			data: {
				labels,
				datasets
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					mode: 'index',
					intersect: false
				},
				plugins: {
					legend: {
						display: false
					},
					tooltip: {
						backgroundColor: tooltipBg,
						titleColor: '#ffffff',
						bodyColor: '#ffffff',
						borderColor: isDark ? '#374151' : '#e2e8f0',
						borderWidth: 1,
						padding: 10,
						cornerRadius: 6,
						boxPadding: 4,
						usePointStyle: true,
						callbacks: {
							label: function (context) {
								let label = context.dataset.label || '';
								if (label) label += ': ';
								if (context.parsed.y !== null) {
									label += new Intl.NumberFormat('en-US').format(context.parsed.y);
								}
								return label;
							}
						}
					}
				},
				scales: {
					x: {
						grid: {
							color: gridColor,
							tickLength: 0
						},
						ticks: {
							color: textColor,
							font: {
								size: 11,
								family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
							},
							maxRotation: 0,
							autoSkip: true,
							maxTicksLimit: 12
						},
						border: {
							display: false
						}
					},
					y: {
						beginAtZero: true,
						grid: {
							color: gridColor
						},
						ticks: {
							color: textColor,
							font: {
								size: 11,
								family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
							},
							precision: 0
						},
						border: {
							display: false
						}
					}
				}
			}
		});
	}

	$effect(() => {
		// Reactive update when timeSeries, theme, or activeMetric changes
		timeSeries;
		theme;
		activeMetric;
		updateChart();
	});

	onMount(() => {
		updateChart();
		return () => {
			if (chartInstance) {
				chartInstance.destroy();
				chartInstance = null;
			}
		};
	});
</script>

<div class="card chart-card">
	<div class="card-header chart-header">
		<div>
			<h2 class="card-title">Traffic Trends</h2>
			<p class="card-subtitle">Visitors and page views over the selected time range</p>
		</div>
		<div class="chart-controls">
			<div class="metric-filter-group">
				<button
					type="button"
					class="filter-btn"
					class:active={activeMetric === 'all'}
					onclick={() => (activeMetric = 'all')}
				>
					All
				</button>
				<button
					type="button"
					class="filter-btn"
					class:active={activeMetric === 'views'}
					onclick={() => (activeMetric = 'views')}
				>
					<span class="dot dot-views"></span> Views
				</button>
				<button
					type="button"
					class="filter-btn"
					class:active={activeMetric === 'visitors'}
					onclick={() => (activeMetric = 'visitors')}
				>
					<span class="dot dot-visitors"></span> Visitors
				</button>
			</div>
		</div>
	</div>
	<div class="card-body chart-body">
		<div class="chart-container">
			<canvas bind:this={canvasEl}></canvas>
		</div>
	</div>
</div>

<style>
	.chart-card {
		width: 100%;
	}

	.chart-header {
		flex-wrap: wrap;
		gap: 12px;
	}

	.chart-controls {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.metric-filter-group {
		display: inline-flex;
		background-color: var(--bg-subtle);
		padding: 3px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-subtle);
	}

	.filter-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		font-size: 12px;
		font-weight: 500;
		color: var(--text-secondary);
		border-radius: calc(var(--radius-sm) - 2px);
		transition: all 0.15s ease;
	}

	.filter-btn:hover {
		color: var(--text-primary);
	}

	.filter-btn.active {
		background-color: var(--bg-surface);
		color: var(--text-primary);
		box-shadow: var(--shadow-sm);
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.dot-views {
		background-color: #3b82f6;
	}

	.dot-visitors {
		background-color: #10b981;
	}

	.chart-body {
		padding: 16px 20px 20px;
	}

	.chart-container {
		position: relative;
		height: 300px;
		width: 100%;
	}

	@media (max-width: 640px) {
		.chart-container {
			height: 240px;
		}
	}
</style>
