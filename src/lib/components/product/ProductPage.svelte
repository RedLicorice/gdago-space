<script lang="ts">
	import T from '../T.svelte';
	import ProductHero from './ProductHero.svelte';
	import ProductSections from './ProductSections.svelte';
	import CtaRow from './CtaRow.svelte';
	import { copy } from '#lib/content/copy.ts';
	import { cases } from '#lib/content/projects.ts';
	import type { Project } from '#lib/content/types.ts';
	import { etch } from '#lib/motion.ts';

	let { project }: { project: Project } = $props();
	const product = $derived(project.product!);
	const next = $derived(
		cases[(cases.findIndex((c) => c.slug === project.slug) + 1) % cases.length]
	);
</script>

<ProductHero {project} />
<ProductSections sections={product.sections} />
<section class="wrap">
	<div>
		<h2 use:etch><T v={product.closing.title} /></h2>
		<CtaRow ctas={product.closing.ctas} />
	</div>
	<a href="/{next.slug}/">
		<span><T v={copy.product.next} /></span>
		<strong>{next.name}</strong>
	</a>
</section>

<style>
	section {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 40px;
		padding-block: var(--space-section);
	}
	h2 {
		margin-bottom: 24px;
		font-size: clamp(1.8rem, 3.6vw, 3rem);
	}
	a {
		display: grid;
		gap: 4px;
		text-decoration: none;
	}
	span {
		color: var(--muted);
	}
	strong {
		font-family: var(--display);
		font-size: clamp(1.4rem, 2.4vw, 2rem);
		line-height: 1.1;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 7px;
	}
	@media (hover: hover) {
		a:hover strong {
			color: var(--accent);
		}
	}
</style>
