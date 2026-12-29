<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Pick one of `count` things. While `auto`, the bar over the current one is the clock. */
	let {
		count,
		at,
		seconds,
		auto,
		waiting,
		pick,
		full,
		label
	}: {
		count: number;
		at: number;
		/** how long a bar takes to fill up */
		seconds: number;
		auto: boolean;
		/** holds the clock */
		waiting: boolean;
		pick: (index: number) => void;
		/** the current bar has filled up */
		full: () => void;
		label: Snippet<[number]>;
	} = $props();
</script>

<div class="steps" class:auto class:waiting style:--seconds="{seconds}s">
	{#each { length: count }, i}
		<button type="button" aria-pressed={i === at} onclick={() => pick(i)}>
			<span class="bar" class:past={i < at} onanimationend={full}></span>
			{@render label(i)}
		</button>
	{/each}
</div>

<style>
	.steps {
		display: flex;
		gap: 12px;
	}
	button {
		position: relative;
		flex: 1 1 auto;
		min-height: 44px;
		padding: 14px 0 6px;
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.92rem;
		line-height: 1.2;
		text-align: left;
		color: var(--muted);
		cursor: pointer;
		transition: color 0.2s;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: inherit;
	}
	.bar {
		position: absolute;
		inset: 0 0 auto;
		height: 2px;
		background: var(--line);
	}
	.bar::after {
		content: '';
		display: block;
		height: 100%;
		background: var(--accent);
		transform: scaleX(0);
		transform-origin: left;
	}
	.auto .past::after,
	[aria-pressed='true'] .bar::after {
		transform: none;
	}
	.auto [aria-pressed='true'] .bar::after {
		animation: fill var(--seconds) linear;
	}
	.waiting .bar::after {
		animation-play-state: paused !important;
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
	@media (max-width: 899px) {
		.steps {
			gap: 10px;
		}
		button {
			font-size: clamp(0.74rem, 3.3vw, 0.92rem);
		}
	}
</style>
