<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import type { DatePreset, DateRange } from '$lib/types';

	interface Props {
		dateRange: DateRange;
		theme: 'light' | 'dark';
		onToggleTheme: () => void;
	}

	let { dateRange, theme, onToggleTheme }: Props = $props();

	let isOpen = $state(false);
	let isRefreshing = $state(false);
	let showCustomModal = $state(false);
	let customFrom = $state('');
	let customTo = $state('');

	$effect(() => {
		customFrom = dateRange.from;
		customTo = dateRange.to;
	});

	const presets: Array<{ id: DatePreset; label: string }> = [
		{ id: 'today', label: 'Today' },
		{ id: 'yesterday', label: 'Yesterday' },
		{ id: '7d', label: 'Last 7 days' },
		{ id: '30d', label: 'Last 30 days' },
		{ id: 'month', label: 'This month' },
		{ id: 'custom', label: 'Custom range...' }
	];

	function selectPreset(preset: DatePreset) {
		isOpen = false;
		if (preset === 'custom') {
			showCustomModal = true;
			return;
		}
		goto(`?range=${preset}`, { keepFocus: true, noScroll: true });
	}

	function applyCustomRange() {
		showCustomModal = false;
		goto(`?range=custom&from=${customFrom}&to=${customTo}`, { keepFocus: true, noScroll: true });
	}

	async function handleRefresh() {
		isRefreshing = true;
		await invalidateAll();
		setTimeout(() => {
			isRefreshing = false;
		}, 300);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			isOpen = false;
			showCustomModal = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="app-header">
	<div class="header-brand">
		<div class="brand-logo">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M22 12h-4l-3 9L9 3l-3 9H2" />
			</svg>
		</div>
		<div class="brand-info">
			<h1 class="brand-title">SitePulse</h1>
			<span class="brand-tag">Analytics</span>
		</div>
	</div>

	<div class="header-actions">
		<div class="date-selector-wrapper">
			<button
				type="button"
				class="btn btn-date"
				aria-expanded={isOpen}
				aria-haspopup="listbox"
				onclick={() => (isOpen = !isOpen)}
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
					<line x1="16" y1="2" x2="16" y2="6" />
					<line x1="8" y1="2" x2="8" y2="6" />
					<line x1="3" y1="10" x2="21" y2="10" />
				</svg>
				<span>{dateRange.label}</span>
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<polyline points="6 9 12 15 18 9" />
				</svg>
			</button>

			{#if isOpen}
				<div class="date-dropdown" role="listbox">
					{#each presets as p}
						<button
							type="button"
							class="dropdown-item"
							class:active={dateRange.preset === p.id}
							role="option"
							aria-selected={dateRange.preset === p.id}
							onclick={() => selectPreset(p.id)}
						>
							<span>{p.label}</span>
							{#if dateRange.preset === p.id}
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
									<polyline points="20 6 9 17 4 12" />
								</svg>
							{/if}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<button
			type="button"
			class="btn btn-icon"
			title="Refresh dashboard"
			aria-label="Refresh dashboard"
			onclick={handleRefresh}
			disabled={isRefreshing}
		>
			<svg class:spin={isRefreshing} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
			</svg>
		</button>

		<button
			type="button"
			class="btn btn-icon"
			title="Toggle theme"
			aria-label="Toggle theme"
			onclick={onToggleTheme}
		>
			{#if theme === 'dark'}
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<circle cx="12" cy="12" r="5" />
					<line x1="12" y1="1" x2="12" y2="3" />
					<line x1="12" y1="21" x2="12" y2="23" />
					<line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
					<line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
					<line x1="1" y1="12" x2="3" y2="12" />
					<line x1="21" y1="12" x2="23" y2="12" />
					<line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
					<line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
				</svg>
			{:else}
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
				</svg>
			{/if}
		</button>
	</div>
</header>

{#if showCustomModal}
	<div class="modal-backdrop">
		<button
			type="button"
			class="backdrop-dismiss"
			aria-label="Dismiss modal"
			onclick={() => (showCustomModal = false)}
		></button>
		<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="custom-modal-title">
			<div class="modal-header">
				<h3 id="custom-modal-title">Select Custom Date Range</h3>
				<button type="button" class="btn-close" aria-label="Close" onclick={() => (showCustomModal = false)}>✕</button>
			</div>
			<div class="modal-body">
				<div class="input-group">
					<label for="custom-from">From</label>
					<input id="custom-from" type="date" bind:value={customFrom} />
				</div>
				<div class="input-group">
					<label for="custom-to">To</label>
					<input id="custom-to" type="date" bind:value={customTo} />
				</div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn" onclick={() => (showCustomModal = false)}>Cancel</button>
				<button type="button" class="btn btn-primary" onclick={applyCustomRange}>Apply Range</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.app-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 20px;
		border-bottom: 1px solid var(--border-subtle);
		flex-wrap: wrap;
		gap: 16px;
	}

	.header-brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.brand-logo {
		width: 34px;
		height: 34px;
		background-color: var(--accent-subtle);
		color: var(--accent-primary);
		border: 1px solid var(--accent-border);
		border-radius: var(--radius-md);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.brand-info {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	.brand-title {
		font-size: 18px;
		font-weight: 700;
		color: var(--text-primary);
		letter-spacing: -0.02em;
	}

	.brand-tag {
		font-size: 12px;
		color: var(--text-muted);
		font-weight: 500;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.date-selector-wrapper {
		position: relative;
	}

	.btn-date {
		gap: 8px;
		font-weight: 500;
		padding: 7px 14px;
	}

	.btn-icon {
		width: 34px;
		height: 34px;
		padding: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.date-dropdown {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		width: 180px;
		background-color: var(--bg-surface);
		border: 1px solid var(--border-medium);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
		z-index: 50;
		padding: 4px;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 12px;
		font-size: 13px;
		color: var(--text-primary);
		border-radius: var(--radius-sm);
		text-align: left;
		transition: background-color 0.1s ease;
	}

	.dropdown-item:hover {
		background-color: var(--bg-surface-hover);
	}

	.dropdown-item.active {
		background-color: var(--accent-subtle);
		color: var(--accent-primary);
		font-weight: 600;
	}

	.spin {
		animation: spin-anim 0.6s linear infinite;
	}

	@keyframes spin-anim {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}

	.modal-backdrop {
		position: fixed;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
		padding: 16px;
	}

	.backdrop-dismiss {
		position: absolute;
		inset: 0;
		background-color: rgba(0, 0, 0, 0.4);
		backdrop-filter: blur(2px);
		border: none;
		cursor: default;
	}

	.modal-card {
		position: relative;
		z-index: 101;
		background-color: var(--bg-surface);
		border: 1px solid var(--border-medium);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-md);
		width: 100%;
		max-width: 380px;
	}

	.modal-header {
		padding: 16px 20px;
		border-bottom: 1px solid var(--border-subtle);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.modal-header h3 {
		font-size: 15px;
		font-weight: 600;
	}

	.btn-close {
		color: var(--text-muted);
		font-size: 14px;
		padding: 4px;
	}

	.modal-body {
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.input-group {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.input-group label {
		font-size: 12px;
		font-weight: 500;
		color: var(--text-secondary);
	}

	.input-group input {
		padding: 8px 12px;
		border: 1px solid var(--border-medium);
		border-radius: var(--radius-sm);
		background-color: var(--bg-surface);
		color: var(--text-primary);
	}

	.modal-footer {
		padding: 14px 20px;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		background-color: var(--bg-subtle);
		border-bottom-left-radius: var(--radius-lg);
		border-bottom-right-radius: var(--radius-lg);
	}
</style>
