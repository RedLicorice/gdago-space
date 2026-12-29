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
		step,
		playing
	}: {
		/** which of the story's steps to show */
		step: number;
		/** the words gather the first time this is true */
		playing: boolean;
	} = $props();

	let host: HTMLDivElement;
	let retype = $state.raw<() => void>();
	let show = $state.raw<(step: number) => void>();

	$effect(() => {
		void i18n.lang;
		retype?.();
	});
	$effect(() => {
		if (playing) show?.(step);
	});

	onMount(() => whenFontReady(start));

	function start(): () => void {
		const still = reducedMotion();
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
			uFrom: { value: 0 },
			uTo: { value: 0 },
			uMix: { value: 0 },
			uApart: { value: still ? 1 : 0 }
		};
		const letters = {
			uGrid: grid,
			uCell: cell,
			uDpr: { value: 1 },
			uTime: time,
			uSettle: { value: still ? 1 : 0 },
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

		let scene: gsap.core.Timeline | undefined;
		show = (to) => {
			const { uFrom, uTo, uMix, uApart } = shape;
			// caught halfway: go on from the form it is closer to, the letters are scrambled anyway
			uFrom.value = uMix.value > 0.5 ? uTo.value : uFrom.value;
			uTo.value = to;
			uMix.value = 0;
			if (still) {
				uFrom.value = to;
				return draw();
			}
			scene?.kill();
			scene = gsap.timeline();
			if (uFrom.value !== to)
				scene
					.to(letters.uSettle, { value: 0.1, duration: 0.35, ease: 'sine.in' })
					.to(uMix, { value: 1, duration: 1, ease: 'sine.inOut' }, 0.1);
			scene.to(letters.uSettle, { value: 1, duration: 0.8, ease: 'sine.out' }, '>-0.3');
			// the phone comes in whole, then in pieces
			if (to === 0) scene.fromTo(uApart, { value: 0 }, { value: 1, duration: 1.6, ease: 'power2.inOut' }, '>-0.2');
		};
		const stop = still
			? () => {}
			: whileVisible(host, (now) => {
					time.value = now;
					draw();
				});

		return () => {
			stop();
			scene?.kill();
			retype = show = undefined;
			stage.dispose();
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
