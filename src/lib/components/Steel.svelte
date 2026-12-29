<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { fragment, STROKES } from '#lib/gfx/steelShader.ts';
	import { createStage, whenFontReady } from '#lib/gfx/stage.ts';
	import { phraseStrip } from '#lib/gfx/textures.ts';

	/** Flowing Damascus steel behind a section. Decorative; fills its positioned parent. */
	let host: HTMLDivElement;

	onMount(() => whenFontReady(start));

	function start(): () => void {
		const still = reducedMotion();
		const stage = createStage(host, 2e6, () => {
			uniforms.uDpr.value = stage.renderer.dpr;
			uniforms.uSize.value = [host.clientWidth, host.clientHeight];
			draw();
		});
		const uniforms = {
			uSize: { value: [1, 1] },
			uDpr: { value: 1 },
			uTime: { value: 0 },
			uEtch: { value: still ? 1 : 0 },
			uLight: { value: 0.5 },
			uStrokes: { value: stage.texture(phraseStrip(STROKES)) }
		};
		const mesh = stage.mesh(fragment, uniforms);
		const draw = () => stage.renderer.render({ scene: mesh });
		if (still) return stage.dispose;

		const ctx = gsap.context(() => {
			gsap.fromTo(
				uniforms.uLight,
				{ value: 0 },
				{
					value: 1,
					ease: 'none',
					scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
				}
			);
			gsap.to(uniforms.uEtch, {
				value: 1,
				duration: 3,
				ease: 'power1.inOut',
				scrollTrigger: { trigger: host, start: 'top 75%' }
			});
		});
		const stop = whileVisible(host, (time) => {
			uniforms.uTime.value = time;
			draw();
		});
		return () => {
			stop();
			ctx.revert();
			stage.dispose();
		};
	}
</script>

<div bind:this={host} aria-hidden="true"></div>

<style>
	div {
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}
	div :global(canvas) {
		display: block;
	}
</style>
