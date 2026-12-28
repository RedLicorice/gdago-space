<script lang="ts">
	import { onMount } from 'svelte';
	import { asciiScene, CELL_RATIO, COLS } from '#lib/gfx/ascii.ts';
	import { reducedMotion, whileVisible } from '#lib/motion.ts';
	import type { SceneName } from '#lib/content/types.ts';

	/** A project's animated drawing, made of characters. Decorative. */
	let { scene }: { scene: SceneName } = $props();

	const STILL_AT = 2.6; // a moment every scene looks complete at
	const FRAME = 1 / 18; // characters read better at a slow, film-like rate
	const render = $derived(asciiScene(scene));
	let pre: HTMLPreElement;

	onMount(() => {
		if (reducedMotion()) return;
		let last = 0;
		return whileVisible(pre, (time) => {
			if (time - last < FRAME) return;
			last = time;
			pre.textContent = render(time);
		});
	});
</script>

<div class="ascii" style="--cols:{COLS * CELL_RATIO}" aria-hidden="true">
	<pre bind:this={pre}>{render(STILL_AT)}</pre>
</div>

<style>
	.ascii {
		container-type: inline-size;
		width: 100%;
	}
	pre {
		margin: 0;
		font-family: var(--mono);
		font-size: calc(100cqw / var(--cols));
		line-height: 1;
		font-variant-ligatures: none;
		overflow: hidden;
		user-select: none;
	}
</style>
