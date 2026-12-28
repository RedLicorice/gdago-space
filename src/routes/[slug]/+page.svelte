<script lang="ts">
	import ProductPage from '#lib/components/product/ProductPage.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const project = $derived(data.project);
</script>

<Seo
	title="{project.name}, gdago"
	description={project.product!.subtitle}
	path="/{project.slug}/"
	image={project.cover?.src}
/>

<!-- a new page per project, so scroll animations start from scratch -->
{#key project.slug}
	<ProductPage {project} />
{/key}
<Footer />
