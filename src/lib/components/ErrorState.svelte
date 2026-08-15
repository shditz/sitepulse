<script lang="ts">
	import { invalidateAll } from '$app/navigation';

	interface Props {
		message?: string;
	}

	let { message = 'Something went wrong while loading the dashboard.' }: Props = $props();
	let isRetrying = $state(false);

	async function handleRetry() {
		isRetrying = true;
		await invalidateAll();
		isRetrying = false;
	}
</script>

<div class="card error-card">
	<div class="error-icon-wrap">
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<circle cx="12" cy="12" r="10" />
			<line x1="12" y1="8" x2="12" y2="12" />
			<line x1="12" y1="16" x2="12.01" y2="16" />
		</svg>
	</div>
	<h2 class="error-title">Unable to load analytics</h2>
	<p class="error-desc">{message}</p>
	<button type="button" class="btn btn-primary" onclick={handleRetry} disabled={isRetrying}>
		{isRetrying ? 'Retrying...' : 'Retry'}
	</button>
</div>

<style>
	.error-card {
		padding: 48px 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.error-icon-wrap {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background-color: var(--color-danger-bg);
		color: var(--color-danger);
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 16px;
	}

	.error-title {
		font-size: 16px;
		font-weight: 600;
		color: var(--text-primary);
		margin-bottom: 6px;
	}

	.error-desc {
		font-size: 13px;
		color: var(--text-secondary);
		max-width: 400px;
		margin-bottom: 20px;
	}
</style>
