<script lang="ts">
	import T from './T.svelte';
	import type { Cta } from '#lib/content/types.ts';

	let {
		cta,
		primary = false,
		forged = false
	}: {
		cta: Cta;
		primary?: boolean;
		/** red etched steel, the metal of the mark's caret */
		forged?: boolean;
	} = $props();
</script>

<a
	class:primary
	class:forged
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
	.forged {
		--layer: color-mix(in srgb, var(--ember), light-dark(#000, #fff) 26%);
		position: relative;
		isolation: isolate;
		overflow: hidden;
		border-color: transparent;
		background: var(--ember);
		color: var(--on-accent);
		font: 400 1.05rem/1.1 var(--etched);
		font-variation-settings: 'ETCH' 100;
	}
	.forged::before {
		content: '';
		position: absolute;
		inset: -1px;
		z-index: -1;
		background: var(--layer);
		mask: url('/img/bar-etched.svg') center / cover no-repeat;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@media (hover: hover) {
		.forged:hover::before {
			transform: scale(1.5);
		}
		a:not(.forged):hover {
			background: var(--ink);
			border-color: var(--ink);
			color: var(--paper);
		}
	}
</style>
