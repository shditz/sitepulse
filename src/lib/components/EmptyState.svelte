<script lang="ts">
	interface Props {
		title?: string;
		description?: string;
	}

	let {
		title = 'No analytics yet',
		description = 'Start sending page view events to see your website performance here.'
	}: Props = $props();

	let activeTab: 'script' | 'curl' = $state('script');
</script>

<div class="card empty-card">
	<div class="empty-icon-wrap">
		<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
			<path d="M22 12h-4l-3 9L9 3l-3 9H2" />
		</svg>
	</div>
	<h2 class="empty-title">{title}</h2>
	<p class="empty-desc">{description}</p>

	<div class="code-snippet-box">
		<div class="snippet-header">
			<div class="tabs-group">
				<button
					type="button"
					class="tab-btn"
					class:active={activeTab === 'script'}
					onclick={() => (activeTab = 'script')}
				>
					Website Embed Script
				</button>
				<button
					type="button"
					class="tab-btn"
					class:active={activeTab === 'curl'}
					onclick={() => (activeTab = 'curl')}
				>
					cURL / API Request
				</button>
			</div>
		</div>

		{#if activeTab === 'script'}
			<pre class="snippet-code"><code>&lt;!-- Paste this before &lt;/head&gt; in your website HTML --&gt;
&lt;script src="http://localhost:5173/tracker.js" data-api="http://localhost:5173/api/events" defer&gt;&lt;/script&gt;</code></pre>
		{:else}
			<pre class="snippet-code"><code>curl -X POST http://localhost:5173/api/events \
  -H "Content-Type: application/json" \
  -d '&#123;"type":"page_view","path":"/","visitor_id":"usr_1","referrer":"https://google.com"&#125;'</code></pre>
		{/if}
	</div>
</div>

<style>
	.empty-card {
		padding: 48px 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.empty-icon-wrap {
		width: 56px;
		height: 56px;
		border-radius: 50%;
		background-color: var(--accent-subtle);
		color: var(--accent-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 16px;
	}

	.empty-title {
		font-size: 18px;
		font-weight: 600;
		color: var(--text-primary);
		margin-bottom: 6px;
	}

	.empty-desc {
		font-size: 14px;
		color: var(--text-secondary);
		max-width: 440px;
		margin-bottom: 24px;
	}

	.code-snippet-box {
		width: 100%;
		max-width: 620px;
		background-color: var(--bg-app);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		text-align: left;
		overflow: hidden;
	}

	.snippet-header {
		padding: 6px 10px;
		background-color: var(--bg-subtle);
		border-bottom: 1px solid var(--border-subtle);
	}

	.tabs-group {
		display: flex;
		gap: 4px;
	}

	.tab-btn {
		padding: 4px 10px;
		font-size: 12px;
		font-weight: 500;
		color: var(--text-secondary);
		border-radius: var(--radius-sm);
		transition: all 0.15s ease;
	}

	.tab-btn:hover {
		color: var(--text-primary);
	}

	.tab-btn.active {
		background-color: var(--bg-surface);
		color: var(--accent-primary);
		font-weight: 600;
		box-shadow: var(--shadow-sm);
	}

	.snippet-code {
		padding: 14px;
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--text-primary);
		overflow-x: auto;
		line-height: 1.6;
	}
</style>
