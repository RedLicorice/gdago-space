<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { FORMS, fragment, POSES } from '#lib/gfx/heroShader.ts';
	import { placePanel, type Panel } from '#lib/gfx/panel.ts';
	import { createStage, rgb, whenFontReady } from '#lib/gfx/stage.ts';
	import { drawScreen, phraseStrip, SCREEN_SIZE } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { heroForms } from '#lib/content/projects.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { onThemeChange } from '#lib/theme.ts';

	/** The metal and its words. The canvas fills the nearest positioned ancestor of its parent. */
	let {
		panel,
		text,
		formed,
		ready
	}: {
		panel: Panel;
		/** the elements whose lines the words stay clear of */
		text: () => HTMLElement[];
		/** resolves when the metal has its form, and the console can start typing */
		formed: Promise<void>;
		/** called once the first frame is on screen, when the panel can come in from zero, or if it never will */
		ready: () => void;
	} = $props();

	let host: HTMLDivElement;
	let setLanguage: (() => void) | undefined;
	let next = $state<() => void>();

	$effect(() => {
		void i18n.lang;
		setLanguage?.();
	});

	onMount(() =>
		whenFontReady(() => {
			try {
				return start();
			} catch {
				// no WebGL: the page goes on without the panel
				ready();
				return () => {};
			}
		})
	);

	function start(): () => void {
		// the canvas is larger than the panel's home, its parent
		const home = host.parentElement!;
		// at home every pixel may be ray-marched: cap how many there are. Those further out are cheap
		const mostPixels = () =>
			(1.6e6 * host.clientWidth * host.clientHeight) / (home.clientWidth * home.clientHeight);
		const place = () =>
			placePanel(panel, home.getBoundingClientRect(), host.getBoundingClientRect(), text());
		const ink = () => rgb(getComputedStyle(home).color);
		const stage = createStage(host, mostPixels, () => {
			place();
			uniforms.uDpr.value = stage.renderer.dpr;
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
			...panel,
			uDpr: { value: 1 },
			uInk: { value: ink() },
			uTime: { value: 0 },
			uPointer: { value: [0, 0] },
			uFrom: { value: FORMS.console },
			uTo: { value: FORMS.console },
			uMix: { value: 0 },
			uTurn: { value: [...POSES.console] },
			uEnergy: { value: 0 },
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
		const stopTheme = onThemeChange(() => {
			uniforms.uInk.value = ink();
			draw();
		});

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
			place(); // the language may have changed the lines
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
			if (heroForms[current].form === 'console' && !molten && scene) rest();
			else draw();
		};

		const moveX = gsap.quickTo(uniforms.uPointer.value, '0', { duration: 0.9, ease: 'power3' });
		const moveY = gsap.quickTo(uniforms.uPointer.value, '1', { duration: 0.9, ease: 'power3' });
		const onMove = (e: PointerEvent) => {
			const box = home.getBoundingClientRect();
			moveX(gsap.utils.clamp(-1, 1, ((e.clientX - box.left) / box.width) * 2 - 1));
			moveY(gsap.utils.clamp(-1, 1, 1 - ((e.clientY - box.top) / box.height) * 2));
		};

		let disposed = false;
		let stop = () => {};
		if (still) {
			panel.uReveal.value = panel.uMetal.value = 1;
			rest();
		} else {
			formed.then(() => {
				// unless a tap has already moved it on
				if (!disposed && !molten && current === 0) rest();
			});
			window.addEventListener('pointermove', onMove, { passive: true });
			let opened = false;
			stop = whileVisible(host, (time) => {
				uniforms.uTime.value = time;
				draw();
				if (opened) return;
				opened = true;
				ready();
			});
		}

		return () => {
			disposed = true;
			stop();
			stopTheme();
			scene?.kill();
			gsap.killTweensOf([panel.uReveal, panel.uMetal, uniforms.uPointer.value]);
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
	.field {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.field :global(canvas) {
		display: block;
	}
	button {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		background: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	button:focus-visible {
		outline-offset: -6px;
	}
</style>
