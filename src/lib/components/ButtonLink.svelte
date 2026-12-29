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
		/** the metal of the mark's caret: an outline that lights up as etched steel */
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
		position: relative;
		isolation: isolate;
		overflow: hidden;
		border: 1.5px solid currentColor;
		color: var(--accent);
		font: 400 1.05rem/1.1 var(--etched);
		font-variation-settings: 'ETCH' 100;
		transition-duration: 0.3s;
	}
	/* the outlines of the layers of the steel, unlit */
	.forged::before {
		content: '';
		position: absolute;
		inset: -2px;
		z-index: -1;
		background: #ff4b4b;
		mask: url('/img/bar-etched.svg') center / cover no-repeat;
		opacity: 0;
		transition: opacity 0.3s ease;
	}
	/* the opening reads these colours, while the button itself is hidden */
	:global(html.pour) .forged {
		background: var(--ember);
		color: var(--on-accent);
	}
	:global(html.pour) .forged::before {
		background: color-mix(in srgb, var(--ember), light-dark(#000, #fff) 26%);
	}
	@media (hover: hover) {
		/* not while the opening plays: it reads the colours of the button at rest */
		:global(html:not(.pour)) a:hover {
			background: #0b0b0d;
			border-color: #ff4b4b;
			color: #ff4b4b;
		}
		:global(html:not(.pour)) .forged:hover {
			color: #0b0b0d;
			font-variation-settings: 'ETCH' 0;
			-webkit-text-stroke: 2px #ff4b4b;
			paint-order: stroke fill;
		}
		:global(html:not(.pour)) .forged:hover::before {
			opacity: 0.2;
		}
	}
</style>
