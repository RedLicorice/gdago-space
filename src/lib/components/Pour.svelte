<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, whileVisible } from '#lib/motion.ts';
	import { heroForms } from '#lib/content/projects.ts';
	import { pathsOf, traceText } from '#lib/gfx/drawings.ts';
	import { pourFragment } from '#lib/gfx/pourShader.ts';
	import { phraseStrip } from '#lib/gfx/textures.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import type { Panel } from '#lib/gfx/panel.ts';
	import { createStage, rgb } from '#lib/gfx/stage.ts';
	import { createTransfer } from '#lib/gfx/transfer.ts';

	/**
	 * The opening: the etched mark stands where the text goes and dissolves into rings of letters that
	 * stop where they make up `title`, `button` and `rest`, while words leave their orbit around the
	 * metal in `panel` for one around the mark. app.html decides whether it plays, by putting the class
	 * `pour` on <html> before the first paint; if this script never runs, CSS shows the text.
	 */
	let {
		panel,
		field,
		area,
		title,
		button,
		rest,
		ended
	}: {
		panel: Panel;
		/** resolves once the panel is being drawn */
		field: Promise<void>;
		/** the box that holds the text, and the mark before it */
		area: () => HTMLElement;
		title: () => HTMLElement;
		button: () => HTMLElement;
		rest: () => HTMLElement[];
		ended: () => void;
	} = $props();

	// seconds
	const GROW = 1.9; // the metal and its words come in
	const START = 1.5; // the mark begins to dissolve
	const FLY = 3.8; // until the last letter has become text
	const TRANSFER = { start: 0.2, duration: 4 }; // words go from the metal to the mark
	const CLEAR = { start: 3, duration: 1.6 }; // the rings they left fill up again

	let host: HTMLDivElement;
	let mark: SVGSVGElement;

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
		const [left, top] = [box.left - sky.left, box.top - sky.top];
		const at = mark.getBoundingClientRect();
		const bar = button().getBoundingClientRect();

		// --- the two drawings, in the code colours pourShader.ts explains
		const scale = Math.min(window.devicePixelRatio || 1, 2);
		const drawing = (draw: (ctx: CanvasRenderingContext2D) => void) => {
			const canvas = document.createElement('canvas');
			canvas.width = Math.ceil(box.width * scale);
			canvas.height = Math.ceil(box.height * scale);
			const ctx = canvas.getContext('2d')!;
			ctx.scale(canvas.width / box.width, canvas.height / box.height);
			draw(ctx);
			return canvas;
		};
		const markDrawing = drawing((ctx) => {
			ctx.translate(at.left - box.left, at.top - box.top);
			ctx.scale(at.width / 1120, at.height / 1120);
			ctx.translate(60, 60);
			etched.forEach((path, i) => {
				ctx.fillStyle = i === etched.length - 1 ? '#f00' : '#000';
				ctx.fill(path);
			});
		});
		const textDrawing = drawing((ctx) => {
			traceText(ctx, title(), box);
			ctx.fillStyle = '#0f0';
			for (const node of rest()) traceText(ctx, node, box);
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
		});

		const middle: [number, number] = [at.left + at.width / 2 - sky.left, at.top + at.height / 2 - sky.top];
		const bottom = sky.height - parseFloat(getComputedStyle(host).paddingBottom);

		const stage = createStage(host, 2.4e6, () => {
			const { clientWidth, clientHeight } = host;
			// the text has moved under the letters: leave it to the page
			if (Math.abs(clientWidth - sky.width) > 1 || Math.abs(clientHeight - sky.height) > 1) return end();
			uniforms.uDpr.value = stage.renderer.dpr;
			draw();
		});
		const picture = (canvas: HTMLCanvasElement) => {
			const texture = stage.texture(canvas);
			texture.premultiplyAlpha = true;
			return texture;
		};
		const phrase = heroForms[0].rings[i18n.lang];
		const cell = panel.uSpacing.value / 2;
		const uniforms = {
			uCanvas: { value: [sky.width, sky.height] },
			uDpr: { value: 1 },
			uFly: { value: 0 },
			uBox: { value: [left, top, box.width, box.height] },
			uMiddle: { value: middle },
			uReach: { value: at.width / 2 },
			uCell: { value: cell },
			uMark: { value: picture(markDrawing) },
			uText: { value: picture(textDrawing) },
			uPhrase: { value: stage.texture(phraseStrip(phrase, Math.ceil(panel.uSpacing.value * scale))) },
			uPhraseLen: { value: phrase.length },
			uSteel: { value: rgb(getComputedStyle(title()).color) },
			uMuted: { value: rgb(getComputedStyle(rest()[0]).color) },
			uRed: { value: rgb(getComputedStyle(button()).backgroundColor) },
			uLayer: { value: rgb(getComputedStyle(button(), '::before').backgroundColor) }
		};
		const mesh = stage.mesh(pourFragment, uniforms);
		const { uSize, uOrigin } = panel;
		const words = createTransfer(
			stage.gl,
			[sky.width, sky.height],
			panel,
			[uOrigin.value[0] + uSize.value[0] / 2, bottom - uOrigin.value[1] - uSize.value[1] / 2],
			middle,
			at.width / 2,
			uniforms.uPhrase,
			phrase.length,
			uniforms.uSteel.value
		);
		const transfer = { time: 0 };
		const draw = () => {
			words.move(transfer.time);
			stage.renderer.render({ scene: mesh });
			stage.renderer.render({ scene: words.mesh, clear: false });
		};

		const { canvas } = stage.gl;
		const texts = [title(), button(), ...rest()];
		const stop = whileVisible(host, draw);
		const scene = gsap
			.timeline({ onComplete: end })
			// from here on the text is ours: the CSS that brings it back is for when we never come
			.set(texts, { animation: 'none' }, 0)
			.set(panel.uOpening, { value: 1 }, 0)
			.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0)
			.to(mark, { opacity: 0, duration: 0.15 }, 0.15)
			.to(panel.uReveal, { value: 1, duration: GROW, ease: 'power1.out' }, 0)
			.to(uniforms.uFly, { value: 1, duration: FLY, ease: 'none' }, START)
			.to(transfer, { time: 1, duration: TRANSFER.duration, ease: 'none' }, TRANSFER.start)
			.to(panel.uOpening, { value: 0, duration: CLEAR.duration, ease: 'sine.inOut' }, CLEAR.start)
			.to(texts, { opacity: 1, duration: 0.3 }, START + FLY)
			.to(canvas, { opacity: 0, duration: 0.3 }, START + FLY + 0.2);

		return () => {
			stop();
			scene.kill();
			panel.uOpening.value = 0;
			gsap.set([mark, ...texts], { clearProps: 'opacity,animation' });
			stage.dispose();
		};
	}
</script>

<div class="pouring" bind:this={host} aria-hidden="true">
	<svg bind:this={mark} viewBox="-60 -60 1120 1120">
		<use href="/img/mark-etched.svg#mark" />
	</svg>
</div>

<style>
	/* lies over the hero, in the same columns */
	.pouring {
		display: none;
		position: absolute;
		/* room below for the letters that turn past the text */
		inset: 0 0 -72px;
		padding-bottom: 72px;
		grid-template-columns: var(--columns);
		place-items: center;
		pointer-events: none;
		z-index: 1; /* over the panel, whose `order` would put it on top */
	}
	:global(.pour) .pouring {
		display: grid;
	}
	.pouring > :global(canvas) {
		position: absolute;
		inset: 0;
	}
	svg {
		width: min(76%, 520px, 66svh);
		height: auto;
		animation: appear 0.5s ease-out;
	}
	/* under the console: whole above the fold, browser bars included */
	@media (max-width: 899px) {
		.pouring {
			place-items: start center;
		}
		svg {
			margin-top: var(--field);
			width: min(76%, 520px, 42svh);
		}
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
