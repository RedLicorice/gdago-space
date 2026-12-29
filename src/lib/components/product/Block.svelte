<script lang="ts">
	import type { Snippet } from 'svelte';
	import T from '../T.svelte';
	import type { Bi } from '#lib/content/types.ts';
	import { etch } from '#lib/motion.ts';

	/** A titled part of a product page. `split` puts the title beside the content on wide screens. */
	let { title, split = false, children }: { title: Bi; split?: boolean; children: Snippet } =
		$props();
</script>

<section class="wrap" class:split>
	<h2 use:etch><T v={title} /></h2>
	<div>{@render children()}</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(24px, 3.4vw, 48px);
		padding-top: clamp(72px, 9vw, 128px);
	}
	h2 {
		font-size: clamp(1.8rem, 3.6vw, 3rem);
	}
	@media (min-width: 900px) {
		.split {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
	}
</style>
