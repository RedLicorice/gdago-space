<script lang="ts">
	import { onMount } from 'svelte';
	import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { FORMS, fragment, POSES, vertex } from '#lib/gfx/heroShader.ts';
	import { drawScreen, phraseStrip, SCREEN_SIZE } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { heroForms } from '#lib/content/projects.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	let host: HTMLDivElement;
	let setLanguage: (() => void) | undefined;
	let next = $state<() => void>();
	/** index in heroForms of the form on show; -1 while the metal is molten */
	let shown = $state(0);
	const project = $derived(heroForms[shown]?.project);

	$effect(() => {
		void i18n.lang;
		setLanguage?.();
	});

	onMount(() => {
		let dispose = () => {};
		let gone = false;
		// canvas text needs the font in memory first
		document.fonts.load("500 44px 'Geist Mono Variable'").then(() => {
			if (!gone) dispose = start();
		});
		return () => {
			gone = true;
			dispose();
		};
	});

	function start(): () => void {
		const renderer = new Renderer({
			alpha: true,
			premultipliedAlpha: true,
			depth: false
		});
		const gl = renderer.gl;
		host.appendChild(gl.canvas);

		const texture = (image: HTMLCanvasElement) =>
			new Texture(gl, { image, generateMipmaps: false, minFilter: gl.LINEAR });
		const phrase = texture(phraseStrip(copy.hero.rings[i18n.lang]));
		const screen = document.createElement('canvas');
		screen.width = screen.height = SCREEN_SIZE;
		drawScreen(screen, [], false);
		const screenTexture = texture(screen);

		const uniforms = {
			uSize: { value: [1, 1] },
			uDpr: { value: renderer.dpr },
			uTime: { value: 0 },
			uPointer: { value: [0, 0] },
			uFrom: { value: FORMS.console },
			uTo: { value: FORMS.console },
			uMix: { value: 0 },
			uTurn: { value: [...POSES.console] },
			uEnergy: { value: 0 },
			uReveal: { value: 0 },
			uEdge: { value: [0, 0] },
			uPhraseLen: { value: copy.hero.rings[i18n.lang].length },
			uPhrase: { value: phrase },
			uScreen: { value: screenTexture }
		};
		const mesh = new Mesh(gl, {
			geometry: new Triangle(gl),
			program: new Program(gl, { vertex, fragment, uniforms, depthTest: false })
		});
		const draw = () => renderer.render({ scene: mesh });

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
		let scene: gsap.core.Timeline | undefined;

		/** Hold the current form, then move on. */
		const rest = () => {
			scene?.kill();
			shown = current;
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
			if (shown < 0) return;
			current = (current + 1) % heroForms.length;
			const { form } = heroForms[current];
			const [pitch, yaw] = POSES[form];
			const { uFrom, uTo, uMix, uEnergy, uTurn } = uniforms;
			uTo.value = FORMS[form];
			const settle = () => {
				uFrom.value = uTo.value;
				uMix.value = 0;
				uTurn.value[1] = yaw;
			};
			if (still) {
				uTurn.value[0] = pitch;
				settle();
				return rest();
			}
			shown = -1;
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
				.call(() => (shown = current), undefined, 1.5)
				.call(() => {
					settle();
					rest();
				});
		};
		next = morph;
		setLanguage = () => {
			const text = copy.hero.rings[i18n.lang];
			phrase.image = phraseStrip(text);
			phrase.needsUpdate = true;
			uniforms.uPhraseLen.value = text.length;
			if (heroForms[current].form === 'console' && shown >= 0) rest();
			else draw();
		};

		const resize = new ResizeObserver(() => {
			const { clientWidth: w, clientHeight: h } = host;
			if (!w || !h) return;
			// every pixel is ray-marched: cap how many there are
			renderer.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.6e6 / (w * h)));
			uniforms.uDpr.value = renderer.dpr;
			renderer.setSize(w, h);
			uniforms.uSize.value = [w, h];
			uniforms.uEdge.value = window.matchMedia('(min-width: 900px)').matches
				? [Math.min(w * 0.2, 170), 0]
				: [0, 72];
			draw();
		});
		resize.observe(host);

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
			resize.disconnect();
			window.removeEventListener('pointermove', onMove);
			setLanguage = undefined;
			next = undefined;
			gl.getExtension('WEBGL_lose_context')?.loseContext();
			gl.canvas.remove();
		};
	}
</script>

<div class="field" bind:this={host} aria-hidden="true"></div>
{#if next}
	<button type="button" aria-label={copy.hero.nextForm[i18n.lang]} onclick={next}></button>
{/if}
{#if project}
	{#key project.slug}
		<a href="/{project.slug}/">{project.name}</a>
	{/key}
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
	/* what the metal stands for right now */
	a {
		position: absolute;
		right: 20px;
		bottom: 24px;
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0 18px;
		border-radius: 22px;
		background: var(--on-panel);
		color: #141519;
		font-weight: 560;
		text-decoration: none;
		animation: arrive 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}
	@media (max-width: 899px) {
		a {
			right: 12px;
			bottom: 12px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		a {
			animation: none;
		}
	}
</style>
