<script lang="ts">
	import { onMount } from 'svelte';
	import Ask from './Ask.svelte';
	import ButtonLink from './ButtonLink.svelte';
	import { gsap, reducedMotion, whileVisible, etch } from '#lib/motion.ts';
	import { eyeFragment } from '#lib/gfx/eyeShader.ts';
	import { createStage, whenNear } from '#lib/gfx/stage.ts';
	import { phraseStrip } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	/** The page's last question, inside an eye that opens as you scroll. */
	let track: HTMLDivElement;
	let host: HTMLDivElement;
	let text: HTMLDivElement;
	let retype: (() => void) | undefined;
	/** the question has come out */
	let asking = $state(false);

	$effect(() => {
		void i18n.lang;
		retype?.();
	});

	onMount(() => whenNear(host, start));

	function start(): () => void {
		const still = reducedMotion();
		const open = { by: still ? 1 : 0 };
		let widest = 0;
		const phrase = () => copy.footer.rings[i18n.lang];

		const stage = createStage(host, 2.4e6, () => {
			const { clientWidth: w, clientHeight: h } = host;
			widest = Math.min(w * 0.42, h * 0.36);
			uniforms.uSize.value = [w, h];
			uniforms.uDpr.value = stage.renderer.dpr;
			draw();
		});
		const strip = stage.texture(phraseStrip(phrase()));
		const uniforms = {
			uSize: { value: [1, 1] },
			uDpr: { value: 1 },
			uTime: { value: 0 },
			uRadius: { value: 0 },
			uEdge: { value: 150 },
			uPhraseLen: { value: phrase().length },
			uPhrase: { value: strip }
		};
		const mesh = stage.mesh(eyeFragment, uniforms);
		const draw = () => {
			uniforms.uRadius.value = widest * open.by;
			stage.renderer.render({ scene: mesh });
		};
		retype = () => {
			strip.image = phraseStrip(phrase());
			strip.needsUpdate = true;
			uniforms.uPhraseLen.value = phrase().length;
			draw();
		};
		const finish = () => {
			retype = undefined;
			stage.dispose();
		};
		if (still) return finish;

		const timeline = gsap
			.timeline({
				scrollTrigger: { trigger: track, start: 'top 35%', end: 'bottom bottom', scrub: 0.6 }
			})
			.to(open, { by: 1, duration: 0.8, ease: 'power1.inOut' })
			.fromTo(
				text,
				{ autoAlpha: 0, scale: 0.9 },
				{
					autoAlpha: 1,
					scale: 1,
					duration: 0.25,
					onStart: () => (asking = true),
					onReverseComplete: () => (asking = false)
				},
				0.5
			)
			.to({}, { duration: 0.2 });
		const stop = whileVisible(host, (time) => {
			uniforms.uTime.value = time;
			draw();
		});
		return () => {
			stop();
			timeline.scrollTrigger?.kill();
			timeline.revert();
			finish();
		};
	}
</script>

<div class="track" bind:this={track}>
	<div class="stage">
		<div class="field" bind:this={host} aria-hidden="true"></div>
		<div class="text eye-text" bind:this={text}>
			<h2 use:etch><Ask playing={asking} centred /></h2>
			<ButtonLink cta={{ label: copy.nav.hi, href: '#hello' }} primary />
		</div>
	</div>
</div>

<style>
	.track {
		height: 210svh;
	}
	.stage {
		position: sticky;
		top: 0;
		display: grid;
		place-items: center;
		height: 100svh;
	}
	.field {
		position: absolute;
		inset: 0;
	}
	.field :global(canvas) {
		display: block;
	}
	.text {
		position: relative;
		display: grid;
		justify-items: center;
		gap: clamp(18px, 2.4vw, 28px);
		width: min(66vw, 54svh);
		text-align: center;
		color: #141519;
		--accent: #cb2420;
		--on-accent: #ffffff;
	}
	h2 {
		font-size: clamp(1.55rem, min(6.6vw, 4.6svh), 3rem);
	}
	@media (prefers-reduced-motion: reduce) {
		.track {
			height: 100svh;
		}
	}
</style>
