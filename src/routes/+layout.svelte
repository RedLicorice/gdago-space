<script lang="ts">
	import { onMount } from 'svelte';
	import { dev } from '$app/env';
	import { afterNavigate } from '$app/navigation';
	import '@fontsource-variable/anybody/wdth.css';
	import '@fontsource-variable/geist/wght.css';
	import '@fontsource-variable/geist-mono/wght.css';
	import '../app.css';
	import polished from '#lib/fonts/Gdamasco-Polished.woff2?url';
	import etched from '#lib/fonts/Gdamasco.woff2?url';
	import Topbar from '#lib/components/Topbar.svelte';
	import { initLang } from '#lib/i18n.svelte.ts';
	import { reducedMotion } from '#lib/motion.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		initLang();
		// offline copy of the site, see src/pwa/sw.ts
		if (!dev) navigator.serviceWorker?.register('/sw.js');
	});

	let page: HTMLDivElement;

	// new pages fade in. No view transition: WebKit rescales its page snapshots
	afterNavigate(({ type }) => {
		if (type === 'enter' || reducedMotion()) return;
		page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
	});
</script>

<svelte:head>
	<link rel="preload" href={polished} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={etched} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />
</svelte:head>

<Topbar />

<div bind:this={page}>{@render children()}</div>
