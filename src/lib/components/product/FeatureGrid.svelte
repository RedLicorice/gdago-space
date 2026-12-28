<script lang="ts">
	import Block from './Block.svelte';
	import T from '../T.svelte';
	import type { Bi, Feature } from '#lib/content/types.ts';

	/** Features side by side, or steps in sequence when `ordered`. */
	let { title, items, ordered = false }: { title: Bi; items: Feature[]; ordered?: boolean } =
		$props();
</script>

<Block {title}>
	<svelte:element this={ordered ? 'ol' : 'ul'} class="grid" style="--n:{items.length}">
		{#each items as item, i (i)}
			<li>
				{#if ordered}<span class="number" aria-hidden="true">{i + 1}</span>{/if}
				<h3><T v={item.name} /></h3>
				<p><T v={item.text} /></p>
			</li>
		{/each}
	</svelte:element>
</Block>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		gap: 0 clamp(20px, 2.4vw, 40px);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding-block: 20px 28px;
		border-top: 2px solid var(--ink);
	}
	.number {
		font-family: var(--display);
		font-stretch: 150%;
		font-weight: 700;
		font-size: 2rem;
		line-height: 1;
		margin-bottom: 12px;
		color: var(--accent);
	}
	p {
		max-width: 52ch;
		color: var(--muted);
	}
	@media (max-width: 1099px) {
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 639px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
