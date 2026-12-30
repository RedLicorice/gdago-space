<script lang="ts">
	import { onMount } from 'svelte';
	import T from './T.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { reducedMotion } from '#lib/motion.ts';

	/**
	 * The page's last question: its verb is rewritten again and again while it can be seen.
	 * `centred` gives the verb a line of its own.
	 */
	let { playing = true, centred = false }: { playing?: boolean; centred?: boolean } = $props();

	const HOLD = 2400; // ms a verb stays, its rewriting included
	const { ask, verbs } = copy.footer;

	let words: HTMLSpanElement;
	let at = $state(0);
	let live = $state(false);
	let onScreen = $state(false);

	onMount(() => {
		live = !reducedMotion();
		const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
		io.observe(words);
		return () => io.disconnect();
	});

	$effect(() => {
		if (!live || !playing || !onScreen) return;
		const next = (at + 1) % verbs.length;
		const timer = setTimeout(() => (at = next), HOLD);
		return () => clearTimeout(timer);
	});
</script>

<T v={ask} />
<span class="words" class:centred bind:this={words}>
	<!-- the room of the longest verb, so that nothing around it moves -->
	{#each verbs as verb (verb.en)}<i data-verb={verb[i18n.lang]}></i>{/each}
	<span class="now"><T v={verbs[at]} {live} /></span>
</span>

<style>
	.words {
		position: relative;
		display: inline-grid;
		white-space: nowrap;
	}
	i {
		grid-area: 1 / 1;
		visibility: hidden;
		font-style: normal;
	}
	i::before {
		content: attr(data-verb);
	}
	.now {
		position: absolute;
		inset: 0;
	}
	.centred {
		display: grid;
	}
	/* while it is rewritten a verb can be wider than its room: let it spill on both sides */
	.centred .now {
		inset-inline: -50%;
	}
</style>
