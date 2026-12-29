<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, whileVisible } from '#lib/motion.ts';
	import { heroForms } from '#lib/content/projects.ts';
	import { pathsOf, traceText } from '#lib/gfx/drawings.ts';
	import { createLetters, type Drawing } from '#lib/gfx/orbits.ts';
	import { phraseStrip } from '#lib/gfx/textures.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import type { Panel } from '#lib/gfx/panel.ts';
	import { createStage, rgb } from '#lib/gfx/stage.ts';

	/**
	 * The opening: the etched mark stands where the metal goes, its caret blinking while the rest
	 * loads. As soon as everything is there it goes. Its body comes apart into letters
	 * that go round in one orbit and become `title`, `button`, `rest` and the words around the
	 * metal; its chevron becomes the metal. app.html decides whether it plays, by putting the class
	 * `pour` on <html> before the first paint; if this script never runs, CSS shows the text.
	 */
	let {
		panel,
		field,
		formed,
		area,
		title,
		button,
		rest,
		ended
	}: {
		panel: Panel;
		/** resolves once the panel is being drawn */
		field: Promise<void>;
		/** to call when the metal has its form */
		formed: () => void;
		/** the box that holds the text */
		area: () => HTMLElement;
		title: () => HTMLElement;
		button: () => HTMLElement;
		rest: () => HTMLElement[];
		ended: () => void;
	} = $props();

	// seconds
	const FLY = 2.8; // until the last letter is in its seat
	const METAL = { start: 0.9, duration: 1.4 }; // from the chevron to the console

	let host: HTMLDivElement;
	let mark: HTMLDivElement;

	onMount(() => {
		const root = document.documentElement;
		if (!root.classList.contains('pour')) return;
		let dispose = () => {};
		let gone = false;
		const end = () => {
			gone = true;
			dispose();
			root.classList.remove('pour');
			ended();
		};
		const size = getComputedStyle(title()).fontSize;
		Promise.all([
			field,
			pathsOf('/img/mark-etched.svg'),
			pathsOf('/img/bar-etched.svg'),
			document.fonts.load(`${size} 'Gdamasco Etched'`),
			document.fonts.load(`${size} 'Gdamasco'`)
		])
			.then(([, etched, layers]) => {
				// too late, or scrolled away: the text is what matters
				if (gone) return;
				if (getComputedStyle(title()).opacity !== '0' || window.scrollY > host.clientHeight / 2) end();
				else dispose = pour(etched, layers, end);
			})
			// no files or no WebGL
			.catch(end);
		return end;
	});

	function pour(etched: Path2D[], layers: Path2D[], end: () => void): () => void {
		const sky = host.getBoundingClientRect();
		const box = area().getBoundingClientRect();
		const at = mark.getBoundingClientRect();
		const bar = button().getBoundingClientRect();

		// --- the two drawings, in the code colours orbits.ts explains
		const scale = Math.min(window.devicePixelRatio || 1, 2);
		const drawing = (
			{ left, top, width, height }: DOMRect,
			draw: (ctx: CanvasRenderingContext2D) => void
		): Drawing => {
			const canvas = document.createElement('canvas');
			canvas.width = Math.ceil(width * scale);
			canvas.height = Math.ceil(height * scale);
			const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
			ctx.scale(canvas.width / width, canvas.height / height);
			draw(ctx);
			return { canvas, box: [left - sky.left, top - sky.top, width, height] };
		};
		const markDrawing = drawing(at, (ctx) => {
			ctx.scale(at.width / 1120, at.height / 1120);
			ctx.translate(60, 60);
			etched.forEach((path, i) => {
				ctx.fillStyle = i === etched.length - 1 ? '#f00' : '#000';
				ctx.fill(path);
			});
		});
		const textDrawing = drawing(box, (ctx) => {
			traceText(ctx, title(), box);
			ctx.fillStyle = '#0f0';
			for (const node of rest()) traceText(ctx, node, box);
			ctx.save();
			ctx.translate(bar.left - box.left, bar.top - box.top);
			ctx.beginPath();
			ctx.roundRect(0, 0, bar.width, bar.height, bar.height / 2);
			ctx.fillStyle = '#f00';
			ctx.fill();
			ctx.clip();
			// as `mask: center / cover` lays out the 640 x 170 file
			const cover = Math.max(bar.width / 640, bar.height / 170);
			ctx.translate((bar.width - 640 * cover) / 2, (bar.height - 170 * cover) / 2);
			ctx.scale(cover, cover);
			ctx.fillStyle = '#f0f';
			for (const path of layers) ctx.fill(path, 'evenodd');
			ctx.restore();
			ctx.fillStyle = '#ff0';
			traceText(ctx, button(), box);
		});

		const stage = createStage(host, 2.4e6, () => {
			const { clientWidth, clientHeight } = host;
			// the text has moved under the letters: leave it to the page
			if (Math.abs(clientWidth - sky.width) > 1 || Math.abs(clientHeight - sky.height) > 1) return end();
			draw();
		});
		const picture = (canvas: HTMLCanvasElement) => {
			const texture = stage.texture(canvas);
			texture.premultiplyAlpha = true;
			return texture;
		};
		// the middle of the rings, and where the mark is from there
		const [width, height] = panel.uSize.value;
		const middle: [number, number] = [
			panel.uOrigin.value[0] + width / 2,
			host.clientHeight - parseFloat(getComputedStyle(host).paddingBottom) - panel.uOrigin.value[1] - height / 2
		];
		const radius = panel.uRadius.value;
		const unit = at.width / 1120;
		panel.uHeart.value = [
			(at.left + at.width / 2 - sky.left - middle[0]) / radius,
			(middle[1] - at.top - at.height / 2 + sky.top) / radius,
			unit / radius
		];
		const phrase = heroForms[0].rings[i18n.lang];
		const size = panel.uSpacing.value / 2;
		const fly = { value: 0 };
		const seats = { value: 1 };
		const letters = createLetters(
			stage.gl,
			{
				panel,
				seconds: FLY,
				canvas: [sky.width, sky.height],
				middle,
				size,
				mark: markDrawing,
				text: textDrawing
			},
			{
				uFly: fly,
				uSeats: seats,
				uSteel: { value: rgb(getComputedStyle(title()).color) },
				uMuted: { value: rgb(getComputedStyle(rest()[0]).color) },
				uRed: { value: rgb(getComputedStyle(button()).backgroundColor) },
				uLabel: { value: rgb(getComputedStyle(button()).color) },
				uLayer: { value: rgb(getComputedStyle(button(), '::before').backgroundColor) }
			},
			picture,
			{
				texture: stage.texture(phraseStrip(phrase)),
				length: phrase.length
			}
		);
		const draw = () => stage.renderer.render({ scene: letters });

		const { canvas } = stage.gl;
		const texts = [title(), button(), ...rest()];
		const stop = whileVisible(host, draw);
		const scene = gsap
			.timeline({ onComplete: end })
			// from here on the text is ours: the CSS that brings it back is for when we never come
			.set(texts, { animation: 'none' }, 0)
			// the canvas has drawn the same mark over it
			.set(mark, { opacity: 0 }, 0.05)
			.set(panel.uMetal, { value: 0 }, 0)
			.to(fly, { value: 1, duration: FLY, ease: 'none' }, 0)
			.to(
				panel.uMetal,
				{ value: 1, duration: METAL.duration, ease: 'sine.inOut', onComplete: formed },
				METAL.start
			)
			// the page goes on where the letters have stopped
			.set(panel.uReveal, { value: 1 }, FLY)
			.set(seats, { value: 0 }, FLY)
			.set(texts, { opacity: 1 }, FLY)
			.set(canvas, { opacity: 0 }, FLY);

		return () => {
			stop();
			scene.kill();
			gsap.set([mark, ...texts], { clearProps: 'opacity,animation' });
			stage.dispose();
		};
	}
</script>

<div class="pouring" bind:this={host} aria-hidden="true">
	<div class="mark" bind:this={mark}>
		<svg viewBox="-60 -60 1120 1120"><use href="/img/mark-etched.svg#steel" /></svg>
		<!-- by itself, so that it keeps blinking while the page is busy -->
		<svg class="caret" viewBox="-60 -60 1120 1120"><use href="/img/mark-etched.svg#caret" /></svg>
	</div>
</div>

<style>
	/* lies over the hero, in the same columns */
	.pouring {
		display: none;
		position: absolute;
		/* room below for the letters that turn past the text */
		inset: 0 0 -72px;
		padding-bottom: 72px;
		grid-template: 1fr / var(--columns);
		pointer-events: none;
		z-index: -1; /* the metal covers the letters that pass behind it */
	}
	:global(.pour) .pouring {
		display: grid;
	}
	.pouring > :global(canvas) {
		position: absolute;
		inset: 0;
	}
	/* in the metal's place, and as large */
	.mark {
		position: relative;
		grid-column: 2;
		place-self: center;
		width: min(72%, 530px, (100svh - var(--topbar)) * 0.74);
		aspect-ratio: 1;
	}
	svg {
		position: absolute;
		inset: 0;
	}
	.caret {
		animation: blink 0.8s steps(2, jump-none) infinite;
	}
	@media (max-width: 899px) {
		.pouring {
			grid-template-rows: var(--field) 1fr;
		}
		.mark {
			grid-column: 1;
			width: min(80%, var(--field) * 0.78);
		}
	}
	@keyframes blink {
		to {
			opacity: 0;
		}
	}
</style>
