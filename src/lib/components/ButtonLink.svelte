<script lang="ts">
	import T from './T.svelte';
	import type { Cta } from '#lib/content/types.ts';

	let { cta, primary = false }: { cta: Cta; primary?: boolean } = $props();
</script>

<a
	class:primary
	href={cta.href}
	target={cta.external ? '_blank' : undefined}
	rel={cta.external ? 'noopener' : undefined}><T v={cta.label} /></a
>

<style>
	a {
		display: inline-flex;
		align-items: center;
		min-height: 48px;
		padding: 8px 22px;
		border: 1px solid var(--ink);
		border-radius: 24px;
		font-weight: 520;
		text-decoration: none;
		transition:
			background-color 0.2s ease,
			color 0.2s ease,
			border-color 0.2s ease;
	}
	.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--on-accent);
	}
	@media (hover: hover) {
		a:hover {
			background: var(--ink);
			border-color: var(--ink);
			color: var(--paper);
		}
	}
</style>
