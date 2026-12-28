<script lang="ts">
	import { onMount } from 'svelte';
	import { RenderTarget } from 'ogl';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { lettersFragment, shapeFragment } from '#lib/gfx/figureShader.ts';
	import { createStage, whenFontReady } from '#lib/gfx/stage.ts';
	import { letterPage } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	/** The story told by its own words: they gather into a figure that changes at every step. */
	let {
		steps
	}: {
		/** the list whose scrolling drives the figure */
		steps: HTMLElement;
	} = $props();

	let host: HTMLDivElement;
	let retype: (() => void) | undefined;

	$effect(() => {
		void i18n.lang;
		retype?.();
	});

	onMount(() => whenFontReady(start));

	function start(): () => void {
		const still = reducedMotion();
		const count = copy.path.steps.length;
		const time = { value: 0 };
		const grid = { value: [1, 1] };
		const cell = { value: [1, 1] };

		const stage = createStage(host, 1.4e6, () => {
			const { clientWidth: w, clientHeight: h } = host;
			const height = gsap.utils.clamp(6.6, 10.5, w / 60);
			const width = height * 0.68;
			cell.value = [width, height];
			grid.value = [Math.ceil(w / width), Math.ceil(h / height)];
			target.setSize(grid.value[0], grid.value[1]);
			letters.uDpr.value = stage.renderer.dpr;
			type();
			draw();
		});
		const { gl, renderer, texture } = stage;
		const target = new RenderTarget(gl, {
			depth: false,
			minFilter: gl.NEAREST,
			magFilter: gl.NEAREST
		});
		const blank = document.createElement('canvas');
		const story = texture(blank);
		const noise = texture(blank);
		const shape = {
			uGrid: grid,
			uCell: cell,
			uTime: time,
			uStage: { value: still ? 2 : 0 },
			uApart: { value: 0 }
		};
		const letters = {
			uGrid: grid,
			uCell: cell,
			uDpr: { value: 1 },
			uTime: time,
			uSettle: { value: 1 },
			uShape: { value: target.texture },
			uStory: { value: story },
			uNoise: { value: noise }
		};
		const shapeMesh = stage.mesh(shapeFragment, shape);
		const lettersMesh = stage.mesh(lettersFragment, letters);

		const type = () => {
			const words = copy.path.steps
				.map(({ word, text }) => `${word[i18n.lang]}. ${text[i18n.lang]} `)
				.join('')
				.toUpperCase();
			const sorted = [...words.replace(/\s/g, '')];
			const [cols, rows] = grid.value;
			const px: [number, number] = [
				cell.value[0] * renderer.dpr,
				cell.value[1] * renderer.dpr
			];
			story.image = letterPage(words, cols, rows, px);
			noise.image = letterPage(gsap.utils.shuffle(sorted).join(''), cols, rows, px);
			story.needsUpdate = noise.needsUpdate = true;
		};
		const draw = () => {
			renderer.render({ scene: shapeMesh, target });
			renderer.render({ scene: lettersMesh });
		};
		retype = () => {
			type();
			draw();
		};

		if (still) return finish;

		// `at` counts steps: each form holds while its step is read, and changes between two
		const progress = { at: 0 };
		const smooth = (a: number, b: number, x: number) => {
			const k = gsap.utils.clamp(0, 1, (x - a) / (b - a));
			return k * k * (3 - 2 * k);
		};
		const tween = gsap.to(progress, {
			at: count,
			ease: 'none',
			scrollTrigger: { trigger: steps, start: 'top 72%', end: 'bottom 72%', scrub: 0.5 }
		});
		const stop = whileVisible(host, (now) => {
			const between = gsap.utils.clamp(0, count - 1, progress.at - 0.5);
			const change = between % 1;
			time.value = now;
			shape.uStage.value = Math.floor(between) + smooth(0.28, 0.72, change);
			shape.uApart.value = smooth(0.1, 0.65, progress.at);
			// letters scramble as the figure changes, and once as it first gathers
			letters.uSettle.value = Math.min(
				1 - 0.9 * smooth(0.12, 0.4, change) * (1 - smooth(0.6, 0.88, change)),
				smooth(-0.1, 0.3, progress.at)
			);
			draw();
		});

		function finish() {
			retype = undefined;
			stage.dispose();
		}
		return () => {
			stop();
			tween.scrollTrigger?.kill();
			tween.kill();
			finish();
		};
	}
</script>

<div class="figure" bind:this={host} aria-hidden="true"></div>

<style>
	.figure {
		position: absolute;
		inset: 0;
	}
	.figure :global(canvas) {
		display: block;
	}
</style>
