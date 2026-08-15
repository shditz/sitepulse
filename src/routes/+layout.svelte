<script lang="ts">
	import '$lib/styles/app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>SitePulse — Lightweight Website Analytics</title>
	<meta name="description" content="Lightweight website analytics dashboard powered by SvelteKit and SQLite" />
</svelte:head>

<div class="sitepulse-app">
	{@render children()}
</div>
