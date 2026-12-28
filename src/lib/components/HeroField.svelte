<script lang="ts">
	import { onMount } from 'svelte';
	import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
	import { gsap, reducedMotion, whileVisible } from '#lib/motion.ts';
	import { fragment, vertex } from '#lib/gfx/heroShader.ts';
	import { drawScreen, phraseStrip, SCREEN_SIZE } from '#lib/gfx/textures.ts';
	import { copy } from '#lib/content/copy.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	let host: HTMLDivElement;
	let setLanguage: (() => void) | undefined;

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
			dpr: Math.min(window.devicePixelRatio || 1, 2),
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
			uMorph: { value: 0 },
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

		// --- the console session: type three commands, melt, come back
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
		let session: gsap.core.Timeline | undefined;
		const run = () => {
			session?.kill();
			script = copy.hero.console.map((line) => line[i18n.lang]);
			const total = script.reduce((n, line) => n + line.length, 0);
			state.typed = still ? total : 0;
			uniforms.uMorph.value = 0;
			paint();
			if (still) return draw();
			session = gsap
				.timeline({ repeat: -1, repeatDelay: 0.6, delay: 0.7 })
				.to(state, { typed: total, duration: total * 0.055, ease: 'none', onUpdate: paint })
				.to(uniforms.uEnergy, { value: 1, duration: 0.7, ease: 'power2.in' }, '+=1.8')
				.to(uniforms.uMorph, { value: 1, duration: 1.3, ease: 'power3.inOut' }, '<0.25')
				.to(uniforms.uEnergy, { value: 0.1, duration: 2.2, ease: 'elastic.out(1, 0.35)' }, '>-0.35')
				.set(state, { typed: 0, onComplete: paint }, '+=1.6')
				.to(uniforms.uEnergy, { value: 0.8, duration: 0.5, ease: 'power2.in' })
				.to(uniforms.uMorph, { value: 0, duration: 1, ease: 'power3.inOut' }, '<0.2')
				.to(uniforms.uEnergy, { value: 0, duration: 1.8, ease: 'elastic.out(1, 0.4)' }, '>-0.3');
		};
		setLanguage = () => {
			const text = copy.hero.rings[i18n.lang];
			phrase.image = phraseStrip(text);
			phrase.needsUpdate = true;
			uniforms.uPhraseLen.value = text.length;
			run();
		};

		const resize = new ResizeObserver(() => {
			const { clientWidth: w, clientHeight: h } = host;
			if (!w || !h) return;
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

		run();
		let stop = () => {};
		if (still) {
			uniforms.uReveal.value = 1;
			draw();
		} else {
			window.addEventListener('pointermove', onMove, { passive: true });
			gsap.to(uniforms.uReveal, { value: 1, duration: 1.8, ease: 'power2.out' });
			stop = whileVisible(host, (time) => {
				uniforms.uTime.value = time;
				draw();
			});
		}

		return () => {
			stop();
			session?.kill();
			gsap.killTweensOf([uniforms.uReveal, uniforms.uPointer.value]);
			resize.disconnect();
			window.removeEventListener('pointermove', onMove);
			setLanguage = undefined;
			gl.getExtension('WEBGL_lose_context')?.loseContext();
			gl.canvas.remove();
		};
	}
</script>

<div class="field" bind:this={host} aria-hidden="true"></div>

<style>
	.field {
		position: absolute;
		inset: 0;
	}
	.field :global(canvas) {
		display: block;
	}
</style>
