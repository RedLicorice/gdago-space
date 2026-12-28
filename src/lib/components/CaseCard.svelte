<script lang="ts">
	import T from './T.svelte';
	import Ascii from './Ascii.svelte';
	import DitherImage from './DitherImage.svelte';
	import { copy } from '#lib/content/copy.ts';
	import type { CaseStudy } from '#lib/content/types.ts';

	let { study }: { study: CaseStudy } = $props();
</script>

<article class:covered={study.cover}>
	<div class="title">
		<h3><a href="/{study.slug}/">{study.name}</a></h3>
		<p class="headline"><T v={study.product.headline} /></p>
	</div>
	<div class="text">
		<p class="desc"><T v={study.desc} /></p>
		<p class="topics">{study.tags.join(', ')}</p>
		<p class="more"><span><T v={copy.work.read} /></span><small><T v={study.status} /></small></p>
	</div>
	<div class="scene on-ink"><Ascii scene={study.scene} /></div>
	{#if study.cover}
		<div class="cover" style:--ratio={study.cover.width / study.cover.height}><DitherImage picture={study.cover} fill /></div>
	{/if}
</article>

<style>
	/* words on the first row, pictures on the second */
	article {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: clamp(20px, 2.6vw, 36px) 12px;
		padding-block: clamp(28px, 4vw, 56px);
		border-top: 1px solid var(--line);
	}
	.title,
	.text {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	h3 {
		font-size: clamp(1.9rem, 3.4vw, 3rem);
		line-height: 1;
		letter-spacing: -0.03em;
	}
	h3 a {
		text-decoration: none;
	}
	/* the whole card is the link */
	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.headline {
		font-size: 1.25rem;
		font-weight: 560;
		line-height: 1.35;
	}
	.desc {
		color: var(--muted);
	}
	.topics {
		font-family: var(--mono);
		font-size: 0.82rem;
		color: var(--muted);
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 20px;
		padding-top: 4px;
	}
	.more span {
		font-weight: 560;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
	}
	.more small {
		font-size: 0.88rem;
		color: var(--muted);
	}
	.scene {
		display: grid;
		align-items: center;
		padding: clamp(14px, 2vw, 28px);
		border-radius: 14px;
		overflow: hidden;
	}
	.cover {
		min-height: 0;
		border-radius: 14px;
		overflow: hidden;
	}
	/* the cover takes the scene's height instead of setting its own */
	.cover :global(.dither) {
		contain: size;
	}
	/* without a cover the drawing sits beside the words */
	@media (min-width: 900px) {
		article:not(.covered) {
			grid-template-rows: auto 1fr;
		}
		article:not(.covered) .scene {
			grid-area: 1 / 1 / span 2;
		}
		article:not(.covered) :is(.title, .text) {
			padding-left: clamp(16px, 2.4vw, 36px);
		}
	}
	@media (hover: hover) {
		article:hover .more span {
			text-decoration-thickness: 3px;
		}
	}
	@media (max-width: 899px) {
		article {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
		.title {
			margin-bottom: 8px;
		}
		.text {
			order: 1;
			padding-top: 4px;
		}
		.cover {
			aspect-ratio: var(--ratio);
		}
	}
</style>
