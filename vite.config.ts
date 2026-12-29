import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({ fallback: '404.html' })
			},
			{
				strategies: 'buildSW',
				base: '/',
				kit: { trailingSlash: 'always' },
				manifest: {
					name: 'gdago',
					short_name: 'gdago',
					description:
						"Giuseppe D'Agostino: AI agents, embedded devices and distributed software, from idea to production.",
					start_url: '/',
					scope: '/',
					display: 'standalone',
					orientation: 'portrait',
					background_color: '#e8eaed',
					theme_color: '#e8eaed',
					icons: [
						{ src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
						{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
						{ src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
						{
							src: 'maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				},
				buildSW: {
					swSrc: 'src/pwa/sw.ts',
					globPatterns: [
						'client/*.{ico,svg,webmanifest}',
						'client/{pwa,maskable,apple}*.png',
						'client/_app/**/*.{js,css}',
						// Latin only: the other alphabets are cached if a page ever asks for them
						'client/_app/**/*-latin-w*-normal*.woff2',
						'client/_app/**/Gdamasco*.woff2',
						'prerendered/**/*.html'
					]
				}
			}
		)
	]
});
