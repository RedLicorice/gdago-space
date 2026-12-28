<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	let { children }: { children: Snippet } = $props();

	// horizontal scroll-snap carousel — swipe on touch, arrows where there's a real mouse
	let grid: HTMLDivElement;
	let canHover = $state(false);
	let atStart = $state(true);
	let atEnd = $state(false);

	const step = () => (grid.firstElementChild?.getBoundingClientRect().width ?? 300) + 12;
	const update = () => {
		atStart = grid.scrollLeft <= 4;
		atEnd = grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 4;
	};

	onMount(() => {
		canHover = window.matchMedia?.('(hover:hover) and (pointer:fine)').matches ?? false;
		update();
	});
</script>

<svelte:window onresize={update} />

<div class="panel-grid" bind:this={grid} onscroll={update}>
	{@render children()}
</div>
{#if canHover && !(atStart && atEnd)}
	<div class="buttons">
		<button
			type="button"
			aria-label={copy.carouselPrevAria[i18n.lang]}
			disabled={atStart}
			onclick={() => grid.scrollBy({ left: -step(), behavior: 'smooth' })}>←</button
		>
		<button
			type="button"
			aria-label={copy.carouselNextAria[i18n.lang]}
			disabled={atEnd}
			onclick={() => grid.scrollBy({ left: step(), behavior: 'smooth' })}>→</button
		>
	</div>
{/if}

<style>
	.panel-grid {
		display: flex;
		gap: 12px;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		/* the carousel scrolls sideways itself, even though the page does not */
		touch-action: pan-x pan-y;
	}
	.panel-grid::-webkit-scrollbar {
		display: none;
	}
	.buttons {
		display: flex;
		gap: 8px;
		margin-top: 16px;
	}
	button {
		width: 48px;
		height: 48px;
		border: 1px solid var(--ink);
		border-radius: 24px;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 1.2rem;
		cursor: pointer;
	}
	button:hover {
		background: var(--ink);
		color: var(--paper);
	}
	button:disabled {
		opacity: 0.3;
		pointer-events: none;
	}
</style>
