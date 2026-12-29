<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { FORMS, fragment, POSES } from '#lib/gfx/heroShader.ts';
	import { createStage, whenFontReady } from '#lib/gfx/stage.ts';
	import { drawScreen, phraseStrip, SCREEN_SIZE } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { heroForms } from '#lib/content/projects.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	let host: HTMLDivElement;
	let setLanguage: (() => void) | undefined;
	let next = $state<() => void>();

	$effect(() => {
		void i18n.lang;
		setLanguage?.();
	});

	onMount(() => whenFontReady(start));

	function start(): () => void {
		// every pixel is ray-marched: cap how many there are
		const stage = createStage(host, 1.6e6, () => {
			const { clientWidth: w, clientHeight: h } = host;
			uniforms.uDpr.value = stage.renderer.dpr;
			uniforms.uSize.value = [w, h];
			uniforms.uEdge.value = window.matchMedia('(min-width: 900px)').matches
				? [Math.min(w * 0.2, 170), 0]
				: [0, 72];
			draw();
		});
		const { texture } = stage;
		const strips = new Map<string, { texture: ReturnType<typeof texture>; length: number }>();
		/** The words that go around a form, ready for the shader. */
		const wordsOf = (index: number) => {
			const text = heroForms[index].rings[i18n.lang];
			if (!strips.has(text))
				strips.set(text, { texture: texture(phraseStrip(text)), length: text.length });
			return strips.get(text)!;
		};
		const screen = document.createElement('canvas');
		screen.width = screen.height = SCREEN_SIZE;
		drawScreen(screen, [], false);
		const screenTexture = texture(screen);

		const uniforms = {
			uSize: { value: [1, 1] },
			uDpr: { value: 1 },
			uTime: { value: 0 },
			uPointer: { value: [0, 0] },
			uFrom: { value: FORMS.console },
			uTo: { value: FORMS.console },
			uMix: { value: 0 },
			uTurn: { value: [...POSES.console] },
			uEnergy: { value: 0 },
			uReveal: { value: 0 },
			uEdge: { value: [0, 0] },
			uPhrase: { value: wordsOf(0).texture },
			uPhraseLen: { value: wordsOf(0).length },
			uPhraseNext: { value: wordsOf(0).texture },
			uPhraseNextLen: { value: wordsOf(0).length },
			uSwap: { value: 0 },
			uScreen: { value: screenTexture }
		};
		const mesh = stage.mesh(fragment, uniforms);
		const draw = () => stage.renderer.render({ scene: mesh });

		const still = reducedMotion();

		// --- the console types its session, then the metal goes through every other form
		const HOLD = 3.4; // seconds a form stays before it melts
		const state = { typed: 0 };
		let script: string[] = [];
		const paint = () => {
			let left = Math.floor(state.typed);
			const lines: string[] = [];
			for (const line of script) {
				if (left <= 0) break;
				lines.push(line.slice(0, left));
				left -= line.length;
			}
			drawScreen(screen, lines, true);
			screenTexture.needsUpdate = true;
		};
		let current = 0;
		let molten = false;
		let scene: gsap.core.Timeline | undefined;

		const setWords = () => {
			uniforms.uPhrase.value = wordsOf(current).texture;
			uniforms.uPhraseLen.value = wordsOf(current).length;
			uniforms.uSwap.value = 0;
		};
		/** The words the wave brings in while the metal changes form. */
		const setNextWords = () => {
			uniforms.uPhraseNext.value = wordsOf(current).texture;
			uniforms.uPhraseNextLen.value = wordsOf(current).length;
		};
		/** Hold the current form, then move on. */
		const rest = () => {
			scene?.kill();
			molten = false;
			const isConsole = heroForms[current].form === 'console';
			if (isConsole) {
				script = copy.hero.console.map((line) => line[i18n.lang]);
				const total = script.reduce((n, line) => n + line.length, 0);
				state.typed = still ? total : 0;
				paint();
				if (still) return draw();
				scene = gsap
					.timeline({ onComplete: morph })
					.to(state, { typed: total, duration: total * 0.055, ease: 'none', onUpdate: paint }, 0.7)
					.to({}, { duration: 1.8 });
			} else if (still) draw();
			else scene = gsap.timeline({ onComplete: morph }).to({}, { duration: HOLD });
		};
		/** Melt into the next form, one full turn on the way. */
		const morph = () => {
			if (molten) return;
			current = (current + 1) % heroForms.length;
			const { form } = heroForms[current];
			const [pitch, yaw] = POSES[form];
			const { uFrom, uTo, uMix, uEnergy, uTurn, uSwap } = uniforms;
			uTo.value = FORMS[form];
			setNextWords();
			const settle = () => {
				uFrom.value = uTo.value;
				uMix.value = 0;
				uTurn.value[1] = yaw;
				setWords();
			};
			if (still) {
				uTurn.value[0] = pitch;
				settle();
				return rest();
			}
			molten = true;
			scene?.kill();
			if (form === 'console') {
				state.typed = 0;
				paint();
			}
			scene = gsap
				.timeline()
				.to(uEnergy, { value: 1, duration: 0.55, ease: 'power2.in' })
				.to(uMix, { value: 1, duration: 1.15, ease: 'power2.inOut' }, 0.25)
				.to(uTurn.value, { 0: pitch, 1: yaw + Math.PI * 2, duration: 1.9, ease: 'power2.inOut' }, 0)
				.to(uEnergy, { value: 0, duration: 1.3, ease: 'power3.out' }, 0.95)
				.to(uSwap, { value: 1, duration: 1.5, ease: 'power1.inOut' }, 0.5)
				.call(() => {
					settle();
					rest();
				});
		};
		next = morph;
		setLanguage = () => {
			setNextWords();
			if (!molten) setWords();
			if (heroForms[current].form === 'console' && !molten) rest();
			else draw();
		};

		const moveX = gsap.quickTo(uniforms.uPointer.value, '0', { duration: 0.9, ease: 'power3' });
		const moveY = gsap.quickTo(uniforms.uPointer.value, '1', { duration: 0.9, ease: 'power3' });
		const onMove = (e: PointerEvent) => {
			const box = host.getBoundingClientRect();
			moveX(gsap.utils.clamp(-1, 1, ((e.clientX - box.left) / box.width) * 2 - 1));
			moveY(gsap.utils.clamp(-1, 1, 1 - ((e.clientY - box.top) / box.height) * 2));
		};

		rest();
		let stop = () => {};
		if (still) {
			uniforms.uReveal.value = 1;
			draw();
		} else {
			window.addEventListener('pointermove', onMove, { passive: true });
			let opened = false;
			stop = whileVisible(host, (time) => {
				uniforms.uTime.value = time;
				draw();
				if (opened) return;
				// the first frame compiles the shader: only then can the reveal play from zero
				opened = true;
				gsap.to(uniforms.uReveal, { value: 1, duration: 1.8, ease: 'power2.out' });
			});
		}

		return () => {
			stop();
			scene?.kill();
			gsap.killTweensOf([uniforms.uReveal, uniforms.uPointer.value]);
			window.removeEventListener('pointermove', onMove);
			setLanguage = undefined;
			next = undefined;
			stage.dispose();
		};
	}
</script>

<div class="field" bind:this={host} aria-hidden="true"></div>
{#if next}
	<button type="button" aria-label={copy.hero.nextForm[i18n.lang]} onclick={next}></button>
{/if}

<style>
	.field,
	button {
		position: absolute;
		inset: 0;
	}
	.field :global(canvas) {
		display: block;
	}
	button {
		width: 100%;
		border: 0;
		background: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	button:focus-visible {
		outline-offset: -6px;
	}
</style>
