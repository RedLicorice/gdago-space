<script lang="ts">
	import { onMount } from 'svelte';
	import { BAYER8 } from '#lib/gfx/bayer.ts';
	import { gsap, reducedMotion } from '#lib/motion.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import type { Picture } from '#lib/content/types.ts';
	import T from './T.svelte';

	/** An image that arrives as a one-bit dither and resolves into the photograph on scroll. */
	let {
		picture,
		fill = false,
		eager = false
	}: {
		picture: Picture;
		/** crop to the parent's box, and show the credit line since there is no caption */
		fill?: boolean;
		eager?: boolean;
	} = $props();

	const CELL = 3; // css px per dither dot
	const INK = [20, 21, 25];
	const PAPER = [232, 234, 237];

	let img: HTMLImageElement;
	let canvas: HTMLCanvasElement;

	onMount(() => {
		if (reducedMotion()) return;
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) {
			canvas.style.display = 'none';
			return;
		}
		let tween: gsap.core.Tween | undefined;
		let observer: IntersectionObserver | undefined;

		const start = () => {
			const cols = (canvas.width = Math.max(1, Math.round(img.clientWidth / CELL)));
			const rows = (canvas.height = Math.max(1, Math.round(img.clientHeight / CELL)));
			// same crop as object-fit: cover
			const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
			const [w, h] = [img.naturalWidth * scale, img.naturalHeight * scale];
			ctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
			const frame = ctx.getImageData(0, 0, cols, rows);
			const px = frame.data;
			for (let i = 0; i < cols * rows; i++) {
				const lum = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
				const y = (i / cols) | 0;
				const lit = Math.pow(lum, 0.8) > BAYER8[(y & 7) * 8 + ((i % cols) & 7)];
				px.set(lit ? PAPER : INK, i * 4);
			}
			canvas.style.background = 'none';
			const state = { p: 0 };
			const paint = () => {
				for (let y = 0; y < rows; y++) {
					// the photograph sweeps in from the top, dot by dot
					const local = state.p * 1.7 - (y / rows) * 0.7;
					for (let x = 0; x < cols; x++) {
						const threshold = BAYER8[((y + 3) & 7) * 8 + ((x + 5) & 7)];
						px[(y * cols + x) * 4 + 3] = local > threshold ? 0 : 255;
					}
				}
				ctx.putImageData(frame, 0, 0);
			};
			paint();
			// from the first visible edge: whatever is on screen is already uncovering
			observer = new IntersectionObserver(([entry]) => {
				if (!entry.isIntersecting) return;
				observer?.disconnect();
				tween = gsap.to(state, { p: 1, duration: 1.2, ease: 'sine.out', onUpdate: paint });
			});
			observer.observe(canvas);
		};
		// fetch ahead of the browser's own lazy loading, so the dither is ready when it scrolls in
		const ahead = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				ahead.disconnect();
				img.loading = 'eager';
			},
			{ rootMargin: '150% 0px' }
		);
		ahead.observe(img);
		img.decode().then(start, () => (canvas.style.display = 'none')); // a broken image shows its alt text
		return () => {
			ahead.disconnect();
			observer?.disconnect();
			tween?.kill();
		};
	});
</script>

<div class="dither" class:fill>
	<img
		bind:this={img}
		src={picture.src}
		alt={picture.alt[i18n.lang]}
		width={picture.width}
		height={picture.height}
		loading={eager ? 'eager' : 'lazy'}
	/>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{#if fill && picture.credit}<small><T v={picture.credit} /></small>{/if}
</div>

<style>
	.dither {
		position: relative;
		background: var(--panel);
	}
	img {
		display: block;
		width: 100%;
		height: auto;
	}
	.fill,
	.fill img {
		height: 100%;
	}
	.fill img {
		object-fit: cover;
	}
	small {
		position: absolute;
		left: 8px;
		bottom: 8px;
		padding: 2px 7px;
		border-radius: 6px;
		background: var(--panel);
		color: var(--on-panel);
		font-size: 0.72rem;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
		pointer-events: none;
		/* covers the photograph until its dither is ready to play from the start */
		background: var(--panel);
	}
	@media (prefers-reduced-motion: reduce) {
		canvas {
			display: none;
		}
	}
</style>
