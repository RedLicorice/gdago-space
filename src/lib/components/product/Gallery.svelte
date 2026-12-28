<script lang="ts">
	import Block from './Block.svelte';
	import T from '../T.svelte';
	import DitherImage from '../DitherImage.svelte';
	import { copy } from '#lib/content/copy.ts';
	import type { Bi, Shot } from '#lib/content/types.ts';

	let { title, shots }: { title: Bi; shots: Shot[] } = $props();

	const PLACEHOLDER = { wide: 16 / 10, tall: 9 / 19 };
	const ratio = ({ picture, shape }: Shot) =>
		picture ? picture.width / picture.height : PLACEHOLDER[shape];
</script>

<Block {title}>
	<div class="shots">
		{#each shots as shot, i (i)}
			<figure class={shot.shape} style="--ratio:{ratio(shot)}">
				<div class="frame">
					{#if shot.picture}
						<DitherImage picture={shot.picture} />
					{:else}
						<div class="placeholder"><T v={copy.product.soon} /></div>
					{/if}
				</div>
				<figcaption><T v={shot.caption} /></figcaption>
			</figure>
		{/each}
	</div>
</Block>

<style>
	/* justified rows: every picture grows with its own proportions, so a row shares one height */
	.shots {
		display: flex;
		flex-wrap: wrap;
		gap: 24px 12px;
	}
	figure {
		flex: var(--ratio) 1 calc(var(--ratio) * 300px);
		margin: 0;
	}
	.tall {
		max-width: 320px;
	}
	.frame {
		border-radius: 14px;
		overflow: hidden;
	}
	.placeholder {
		display: grid;
		place-items: center;
		aspect-ratio: var(--ratio);
		padding: 12px;
		text-align: center;
		color: var(--muted);
		background: conic-gradient(
				var(--line) 25%,
				transparent 0 50%,
				var(--line) 0 75%,
				transparent 0
			)
			0 0 / 6px 6px;
	}
	figcaption {
		padding-top: 8px;
		font-size: 0.92rem;
		color: var(--muted);
	}
</style>
