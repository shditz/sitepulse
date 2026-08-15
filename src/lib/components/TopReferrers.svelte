<script lang="ts">
	import type { ReferrerItem } from '$lib/types';
	import { formatNumber } from '$lib/utils';

	interface Props {
		referrers: ReferrerItem[];
	}

	let { referrers }: Props = $props();
</script>

<div class="card">
	<div class="card-header">
		<div>
			<h2 class="card-title">Top Referrers</h2>
			<p class="card-subtitle">Traffic sources driving visitors</p>
		</div>
	</div>

	<div class="table-wrapper">
		{#if referrers.length === 0}
			<div class="empty-list">No referrer data recorded in this period.</div>
		{:else}
			<table class="data-table">
				<thead>
					<tr>
						<th style="width: 55%;">Source</th>
						<th style="width: 25%; text-align: right;">Views</th>
						<th style="width: 20%; text-align: right;">Share</th>
					</tr>
				</thead>
				<tbody>
					{#each referrers as ref}
						<tr>
							<td>
								<div class="source-info">
									<span class="source-name">{ref.referrer}</span>
								</div>
								<div class="progress-bar-bg">
									<div class="progress-bar-fill" style="width: {ref.share}%;"></div>
								</div>
							</td>
							<td style="text-align: right; font-weight: 500;">
								{formatNumber(ref.views)}
							</td>
							<td style="text-align: right; color: var(--text-muted); font-variant-numeric: tabular-nums;">
								{ref.share}%
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>

<style>
	.source-info {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.source-name {
		font-size: 13px;
		font-weight: 500;
		color: var(--text-primary);
	}

	.empty-list {
		padding: 32px 20px;
		text-align: center;
		color: var(--text-muted);
		font-size: 13px;
	}
</style>
