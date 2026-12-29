<script lang="ts">
	import T from './T.svelte';
	import Ascii from './Ascii.svelte';
	import AsciiPhoto from './AsciiPhoto.svelte';
	import { copy } from '#lib/content/copy.ts';
	import type { CaseStudy } from '#lib/content/types.ts';

	let { study }: { study: CaseStudy } = $props();
</script>

<article>
	<div class="title">
		<h3><a href="/{study.slug}/">{study.name}</a></h3>
		<p class="headline"><T v={study.product.headline} /></p>
	</div>
	<div class="text">
		<p class="desc"><T v={study.desc} /></p>
		<p class="topics">{study.tags.join(', ')}</p>
		<p class="more"><span><T v={copy.work.read} /></span><small><T v={study.status} /></small></p>
	</div>
	<div class="picture">
		{#if study.cover}
			<AsciiPhoto scene={study.scene} picture={study.cover} />
		{:else}
			<div class="drawing on-ink"><Ascii scene={study.scene} /></div>
		{/if}
	</div>
</article>

<style>
	/* the picture on the left, the words beside it */
	article {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		grid-template-rows: auto 1fr;
		gap: clamp(20px, 2.6vw, 36px) clamp(28px, 3.4vw, 48px);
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
	.picture {
		grid-area: 1 / 1 / span 2;
	}
	.drawing {
		padding: clamp(14px, 2vw, 28px);
		border-radius: 14px;
	}
	@media (hover: hover) {
		article:hover .more span {
			text-decoration-thickness: 3px;
		}
	}
	@media (max-width: 899px) {
		article {
			grid-template: none / minmax(0, 1fr);
			gap: 12px;
		}
		.title {
			margin-bottom: 8px;
		}
		.text {
			order: 1;
			padding-top: 4px;
		}
		.picture {
			grid-area: auto;
		}
	}
</style>
