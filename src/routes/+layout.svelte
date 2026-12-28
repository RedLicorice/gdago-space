<script lang="ts">
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import '@fontsource-variable/anybody/wdth.css';
	import '@fontsource-variable/geist/wght.css';
	import '@fontsource-variable/geist-mono/wght.css';
	import '../app.css';
	import Topbar from '#lib/components/Topbar.svelte';
	import { initLang } from '#lib/i18n.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		initLang();
		// registers the service worker (production build only); the page reloads itself on update
		import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
	});

	// cross-fade between pages with the View Transitions API where the browser has it
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="manifest" href="/manifest.webmanifest" />
	<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />
</svelte:head>

<Topbar />

{@render children()}
