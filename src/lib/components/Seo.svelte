<script lang="ts">
	import { i18n } from '#lib/i18n.svelte.ts';
	import type { Bi } from '#lib/content/types.ts';

	const ORIGIN = 'https://gdago.space';
	let {
		title,
		description,
		path,
		image = '/og.png'
	}: { title: string; description: Bi; path: string; image?: string } = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description[i18n.lang]} />
	<link rel="canonical" href={ORIGIN + path} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description[i18n.lang]} />
	<meta property="og:url" content={ORIGIN + path} />
	<meta property="og:image" content={ORIGIN + image} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
