<script lang="ts">
	import type { TopPageItem } from '$lib/types';
	import { formatNumber } from '$lib/utils';

	interface Props {
		pages: TopPageItem[];
	}

	let { pages }: Props = $props();
</script>

<div class="card">
	<div class="card-header">
		<div>
			<h2 class="card-title">Top Pages</h2>
			<p class="card-subtitle">Most viewed URLs in this period</p>
		</div>
	</div>

	<div class="table-wrapper">
		{#if pages.length === 0}
			<div class="empty-list">No page views recorded in this period.</div>
		{:else}
			<table class="data-table">
				<thead>
					<tr>
						<th style="width: 55%;">Page Path</th>
						<th style="width: 25%; text-align: right;">Views</th>
						<th style="width: 20%; text-align: right;">Share</th>
					</tr>
				</thead>
				<tbody>
					{#each pages as page}
						<tr>
							<td>
								<span class="path-text" title={page.path}>{page.path}</span>
								<div class="progress-bar-bg">
									<div class="progress-bar-fill" style="width: {page.share}%;"></div>
								</div>
							</td>
							<td style="text-align: right; font-weight: 500;">
								{formatNumber(page.views)}
							</td>
							<td style="text-align: right; color: var(--text-muted); font-variant-numeric: tabular-nums;">
								{page.share}%
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>

<style>
	.path-text {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--text-primary);
		display: block;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 260px;
	}

	.empty-list {
		padding: 32px 20px;
		text-align: center;
		color: var(--text-muted);
		font-size: 13px;
	}
</style>
