/// <reference lib="webworker" />
import { clientsClaim } from '@vite-pwa/workbox-swkit/core';
import { ExpirationPlugin } from '@vite-pwa/workbox-swkit/expiration';
import {
	cleanupOutdatedCaches,
	matchPrecache,
	precacheAndRoute,
	type PrecacheEntry
} from '@vite-pwa/workbox-swkit/precaching';
import { registerRoute } from '@vite-pwa/workbox-swkit/routing';
import { CacheFirst, NetworkOnly } from '@vite-pwa/workbox-swkit/strategies';

declare const self: ServiceWorkerGlobalScope & {
	__WB_MANIFEST: (PrecacheEntry | string)[];
};

self.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();

// Pages come from the network, so a release shows at the first visit; offline, from the precache.
// The first route that matches wins: this one has to stay above precacheAndRoute.
registerRoute(
	({ request }) => request.mode === 'navigate',
	new NetworkOnly({
		networkTimeoutSeconds: 4,
		plugins: [
			{
				// the host lets browsers keep a page for ten minutes: ask it every time
				requestWillFetch: async ({ request }) => new Request(request, { cache: 'no-cache' }),
				handlerDidError: async ({ request }) => matchPrecache(new URL(request.url).pathname)
			}
		]
	})
);

precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
	/\/img\/[\w-]+\.webp$|\.woff2$/,
	new CacheFirst({
		cacheName: 'media',
		plugins: [new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 })]
	})
);
