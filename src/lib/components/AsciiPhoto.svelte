<script lang="ts">
	import { onMount } from 'svelte';
	import { asciiScene, CELL_RATIO, COLS, RAMP, ROWS } from '#lib/gfx/ascii.ts';
	import { BAYER8 } from '#lib/gfx/bayer.ts';
	import { drawCover, fetchAhead } from '#lib/gfx/photo.ts';
	import { whenNear } from '#lib/gfx/stage.ts';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import type { Picture, SceneName } from '#lib/content/types.ts';
	import T from './T.svelte';

	/**
	 * A project's character drawing that turns into its photograph once it is `open`: every
	 * character shifts to the one that matches the photo there, takes its colour, then opens on it.
	 */
	let {
		scene,
		picture,
		playing,
		open
	}: {
		scene: SceneName;
		picture: Picture;
		/** the drawing moves */
		playing: boolean;
		/** closing it brings the drawing back at once */
		open: boolean;
	} = $props();

	const FRAME = 1 / 18; // same film-like rate as Ascii.svelte
	const MORPH = 1.7; // seconds
	const CELLS = COLS * ROWS;
	const FIRST = 32; // printable ASCII, the range the atlas holds
	const LAST = 126;

	let img: HTMLImageElement;
	let canvas: HTMLCanvasElement;
	let turn = $state.raw<(open: boolean) => void>();

	$effect(() => turn?.(open));

	const clamp = gsap.utils.clamp(0, 1);
	const cellAt = (i: number) => [i % COLS, Math.floor(i / COLS)];
	/** when each cell takes its turn, 0..1: a sweep from the left, broken up by the dither */
	const turns = Array.from({ length: CELLS }, (_, i) => {
		const [col, row] = cellAt(i);
		return 0.5 * BAYER8[(row & 7) * 8 + (col & 7)] + 0.5 * (col / COLS);
	});
	const local = (progress: number, turn: number) => clamp((progress * 1.5 - turn) / 0.5);

	onMount(() => (reducedMotion() ? undefined : whenNear(canvas, start)));

	function start(): () => void {
		const ctx = canvas.getContext('2d')!;
		const render = asciiScene(scene);
		const atlas = document.createElement('canvas');
		const tint = document.createElement('canvas');
		tint.width = COLS;
		tint.height = ROWS;
		/** the photo as characters: an index in RAMP for every cell */
		let target: number[] | undefined;
		let [cw, ch] = [0, 0]; // one cell, in canvas pixels

		const resize = new ResizeObserver(() => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			cw = Math.max(1, Math.round((canvas.clientWidth * dpr) / COLS));
			ch = Math.max(1, Math.round((canvas.clientHeight * dpr) / ROWS));
			canvas.width = cw * COLS;
			canvas.height = ch * ROWS;
			atlas.width = cw * (LAST - FIRST + 1);
			atlas.height = ch;
			const pen = atlas.getContext('2d')!;
			pen.font = `500 ${ch}px 'Geist Mono Variable', monospace`;
			pen.textAlign = 'center';
			pen.textBaseline = 'middle';
			pen.fillStyle = '#e8eaed';
			for (let c = FIRST; c <= LAST; c++) {
				pen.fillText(String.fromCharCode(c), (c - FIRST + 0.5) * cw, ch / 2);
			}
			draw(gsap.ticker.time);
		});

		/** Average the photo down to one colour per cell. */
		const readPhoto = () => {
			const pen = tint.getContext('2d', { willReadFrequently: true })!;
			pen.imageSmoothingQuality = 'high';
			drawCover(pen, img, COLS, ROWS);
			const frame = pen.getImageData(0, 0, COLS, ROWS);
			const px = frame.data;
			const lum = Array.from(
				{ length: CELLS },
				(_, i) => px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11
			);
			// stretch the contrast, so a dark photo still uses the whole ramp
			const sorted = lum.toSorted((a, b) => a - b);
			const low = sorted[Math.floor(CELLS * 0.05)];
			const range = Math.max(1, sorted[Math.floor(CELLS * 0.95)] - low);
			target = lum.map((v) => Math.round(clamp((v - low) / range) * (RAMP.length - 1)));
			// characters cover little of their cell: keep the hue, lift the brightness
			for (let i = 0; i < CELLS; i++) {
				const peak = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2], 1);
				const lift = Math.max(1, (110 + peak * 0.57) / peak);
				for (let c = 0; c < 3; c++) px[i * 4 + c] *= lift;
			}
			pen.putImageData(frame, 0, 0);
		};

		// `ready` lets a photo that loads late catch up smoothly
		const state = { open: 0, ready: 0 };
		let drawn = -1;
		let last = 0;

		const draw = (time: number) => {
			const p = state.open * state.ready;
			drawn = p;
			last = time;
			const { width: w, height: h } = canvas;
			ctx.clearRect(0, 0, w, h);
			if (p >= 1) return;
			const shift = clamp(p / 0.65);
			const open = clamp((p - 0.4) / 0.6);
			const text = render(time);

			for (let i = 0; i < CELLS; i++) {
				const [col, row] = cellAt(i);
				let glyph = text[row * (COLS + 1) + col];
				const l = target ? local(shift, turns[i]) : 0;
				if (l > 0) {
					const from = RAMP.indexOf(glyph);
					const mix = gsap.utils.interpolate(from < 0 ? 6 : from, target![i], l);
					glyph = RAMP[Math.round(mix)];
				}
				if (glyph === ' ') continue;
				const at = (glyph.charCodeAt(0) - FIRST) * cw;
				ctx.drawImage(atlas, at, 0, cw, ch, col * cw, row * ch, cw, ch);
			}
			if (shift > 0) {
				ctx.globalCompositeOperation = 'source-atop';
				ctx.globalAlpha = shift;
				ctx.imageSmoothingEnabled = false;
				ctx.drawImage(tint, 0, 0, w, h);
				ctx.globalAlpha = 1;
			}
			ctx.globalCompositeOperation = 'destination-over';
			ctx.fillStyle = getComputedStyle(canvas).color;
			ctx.fillRect(0, 0, w, h);
			ctx.globalCompositeOperation = 'source-over';
			if (open <= 0) return;
			for (let i = 0; i < CELLS; i++) {
				const l = local(open, turns[i]);
				if (l <= 0) continue;
				const [col, row] = cellAt(i);
				const [x, y] = [Math.floor((cw * (1 - l)) / 2), Math.floor((ch * (1 - l)) / 2)];
				ctx.clearRect(col * cw + x, row * ch + y, cw - 2 * x, ch - 2 * y);
			}
		};

		canvas.style.background = 'none';
		resize.observe(canvas);
		const stop = whileVisible(canvas, (time) => {
			const p = state.open * state.ready;
			if (p === drawn && (!playing || p >= 1 || time - last < FRAME)) return;
			draw(time);
		});
		let morph: gsap.core.Tween | undefined;
		turn = (open) => {
			morph?.kill();
			if (open) morph = gsap.to(state, { open: 1, duration: MORPH, ease: 'sine.inOut' });
			else state.open = 0;
		};
		let arrive: gsap.core.Tween | undefined;
		let gone = false;
		const stopFetching = fetchAhead(img);
		img.decode().then(
			() => {
				if (gone) return;
				readPhoto();
				arrive = gsap.to(state, { ready: 1, duration: 0.8, ease: 'power2.out' });
			},
			() => {} // no photo: the drawing stays
		);

		return () => {
			gone = true;
			stop();
			stopFetching();
			resize.disconnect();
			morph?.kill();
			turn = undefined;
			arrive?.kill();
		};
	}
</script>

<div class="morph" style:aspect-ratio={(COLS * CELL_RATIO) / ROWS}>
	<img
		bind:this={img}
		src={picture.src}
		alt={picture.alt[i18n.lang]}
		width={picture.width}
		height={picture.height}
		loading="lazy"
	/>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{#if picture.credit}<small><T v={picture.credit} /></small>{/if}
</div>

<style>
	.morph {
		position: relative;
		overflow: hidden;
		border-radius: 14px;
		background: var(--panel);
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	img {
		object-fit: cover;
	}
	canvas {
		/* covers the photograph until the first drawing is ready; the script paints with `color` */
		background: var(--panel);
		color: var(--panel);
		pointer-events: none;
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
	@media (prefers-reduced-motion: reduce) {
		canvas {
			display: none;
		}
	}
</style>
