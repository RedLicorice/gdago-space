<script lang="ts">
	import ButtonLink from '../ButtonLink.svelte';
	import type { Cta } from '#lib/content/types.ts';

	let { ctas }: { ctas: Cta[] } = $props();
</script>

<div>
	{#each ctas as cta, i (cta.href)}
		<ButtonLink {cta} primary={i === 0} />
	{/each}
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
</style>
