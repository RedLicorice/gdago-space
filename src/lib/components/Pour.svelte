<script lang="ts">
	import { onMount } from 'svelte';
	import { Geometry, Mesh, Program } from 'ogl';
	import { gsap, whileVisible } from '#lib/motion.ts';
	import { grainsOf, inkArea, pathsOf, strokes, traceText, type Grain } from '#lib/gfx/grains.ts';
	import { MARK } from '#lib/gfx/mark.ts';
	import { grainFragment, grainVertex } from '#lib/gfx/pourShader.ts';
	import { createStage } from '#lib/gfx/stage.ts';

	/**
	 * The opening: the etched mark stands where the text goes, melts, and comes apart into particles.
	 * Those of the steel become `title`, those of the red caret `button`; `rest` fades in. app.html
	 * decides whether it plays, by putting the class `pour` on <html> before the first paint; if this
	 * script never runs, CSS shows the text.
	 */
	let {
		title,
		button,
		rest
	}: {
		title: () => HTMLElement;
		button: () => HTMLElement;
		rest: () => HTMLElement[];
	} = $props();

	// seconds
	const HOLD = 0.9;
	const MELT = 1.5;
	const LOOSE = 1.05; // from the start of the melting to the first grains leaving
	const FLY = 2.1;
	const LANDED = HOLD + LOOSE + FLY;

	const MAX_GRAINS = 30000;
	const SCALE = 2; // canvas px per css px when measuring a drawing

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
		};
		const size = getComputedStyle(title()).fontSize;
		Promise.all([
			pathsOf('/img/mark-etched.svg'),
			pathsOf('/img/bar-etched.svg'),
			document.fonts.load(`${size} 'Gdamasco Etched'`),
			document.fonts.load(`${size} 'Gdamasco'`)
		])
			.then(([etched, layers]) => {
				// too late, or scrolled away: the text is what matters
				if (gone) return;
				if (getComputedStyle(title()).opacity !== '0' || window.scrollY > host.clientHeight / 2) end();
				else dispose = pour(etched, layers, end);
			})
			// no files or no WebGL
			.catch(end);
		return end;
	});

	/** A computed colour as WebGL wants it. */
	function rgb(color: string): number[] {
		const ctx = document.createElement('canvas').getContext('2d')!;
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, 1, 1);
		return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((c) => c / 255);
	}

	function pour(etched: Path2D[], layers: Path2D[], end: () => void): () => void {
		const box = host.getBoundingClientRect();
		const [w, h] = [box.width, box.height];

		// --- what the metal looks like, and what it turns into
		const shape = (draw: (ctx: CanvasRenderingContext2D) => void) => {
			const canvas = document.createElement('canvas');
			canvas.width = Math.ceil(w * SCALE);
			canvas.height = Math.ceil(h * SCALE);
			const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
			ctx.scale(SCALE, SCALE);
			draw(ctx);
			return ctx;
		};
		const part = (paths: Path2D[]) =>
			shape((ctx) => {
				const at = mark.getBoundingClientRect();
				ctx.translate(at.left - box.left, at.top - box.top);
				ctx.scale(at.width / 1120, at.height / 1120);
				ctx.translate(60, 60);
				for (const path of paths) ctx.fill(path);
			});
		const bar = button().getBoundingClientRect();
		const pill = (ctx: CanvasRenderingContext2D) => {
			ctx.translate(bar.left - box.left, bar.top - box.top);
			ctx.beginPath();
			ctx.roundRect(0, 0, bar.width, bar.height, bar.height / 2);
		};
		const barLayers = shape((ctx) => {
			pill(ctx);
			ctx.clip();
			// as `mask: center / cover` lays out the 640 x 170 file
			const cover = Math.max(bar.width / 640, bar.height / 170);
			ctx.translate((bar.width - 640 * cover) / 2, (bar.height - 170 * cover) / 2);
			ctx.scale(cover, cover);
			for (const path of layers) ctx.fill(path, 'evenodd');
		});
		const { data: layerPixels, width: layerWidth } = barLayers.getImageData(
			0,
			0,
			barLayers.canvas.width,
			barLayers.canvas.height
		);

		const steel = rgb(getComputedStyle(title()).color);
		const red = rgb(getComputedStyle(button()).backgroundColor);
		const redLayer = rgb(getComputedStyle(button(), '::before').backgroundColor);
		const redAt = ([x, y]: Grain) =>
			layerPixels[(Math.floor(y * SCALE) * layerWidth + Math.floor(x * SCALE)) * 4 + 3] > 127
				? redLayer
				: red;

		const solid = part([MARK.ring, MARK.chevron, MARK.caret].map((d) => new Path2D(d)));
		const strokeAt = strokes(solid, SCALE);
		const side = mark.getBoundingClientRect().width;
		// where the wax runs: a few long tongues, and hardly anything between them
		const phase = Math.random() * 9;
		const tongue = (x: number) => {
			const u = (x / side) * 46 + phase;
			const n = 0.5 + 0.25 * (Math.sin(u) + Math.sin(u * 0.53 + 1.7));
			return side * (0.04 + 0.27 * n ** 3);
		};

		const meshes = [
			{
				from: part(etched.slice(0, -1)),
				to: shape((ctx) => traceText(ctx, title(), box)),
				colorFrom: steel,
				colorTo: () => steel
			},
			{
				from: part(etched.slice(-1)),
				to: shape((ctx) => {
					pill(ctx);
					ctx.fill();
				}),
				colorFrom: red,
				colorTo: redAt
			}
		].map(({ from, to, colorFrom, colorTo }) => {
			const area = inkArea(from, SCALE);
			const count = Math.min(MAX_GRAINS, area / 1.6);
			const step = [Math.sqrt(area / count), Math.sqrt(inkArea(to, SCALE) / count)];
			// left goes with left, loosely: streams cross without tangling
			const order = (grains: Grain[]) =>
				grains
					.map((grain) => ({ grain, key: grain[0] + (Math.random() - 0.5) * w * 0.16 }))
					.sort((a, b) => a.key - b.key)
					.map(({ grain }) => grain);
			const a = order(grainsOf(from, SCALE, step[0]));
			const b = order(grainsOf(to, SCALE, step[1]));
			const n = Math.max(a.length, b.length);
			const data = {
				aFrom: new Float32Array(n * 2),
				aTo: new Float32Array(n * 2),
				aMelt: new Float32Array(n * 4),
				aColorFrom: new Float32Array(n * 3),
				aColorTo: new Float32Array(n * 3)
			};
			for (let i = 0; i < n; i++) {
				const start = a[Math.floor((i * a.length) / n)];
				const goal = b[Math.floor((i * b.length) / n)];
				const [stroke, depth] = strokeAt(start);
				const run = tongue(start[0]);
				const chance = Math.random();
				data.aFrom.set(start, i * 2);
				data.aTo.set(goal, i * 2);
				data.aMelt.set(
					[
						run * depth ** 1.5,
						Math.min(1 + (1.5 * run * Math.sqrt(depth)) / stroke, 3.2),
						// the tips let go first
						0.5 * (1 - depth) + 0.5 * chance,
						Math.random()
					],
					i * 4
				);
				data.aColorFrom.set(colorFrom, i * 3);
				data.aColorTo.set(colorTo(goal), i * 3);
			}
			return { data, step };
		});

		// --- the drawing
		const stage = createStage(host, 2.4e6, () => {
			const { clientWidth, clientHeight } = host;
			// the text has moved under the grains: leave it to the page
			if (Math.abs(clientWidth - w) > 1 || Math.abs(clientHeight - h) > 1) return end();
			dpr.value = stage.renderer.dpr;
			draw();
		});
		const { gl, renderer } = stage;
		const dpr = { value: 1 };
		const time = { value: 0 };
		const melt = { value: 0 };
		const fly = { value: 0 };
		const clouds = meshes.map(({ data, step }) => {
			const cloud = new Mesh(gl, {
				mode: gl.POINTS,
				geometry: new Geometry(gl, {
					aFrom: { size: 2, data: data.aFrom },
					aTo: { size: 2, data: data.aTo },
					aMelt: { size: 4, data: data.aMelt },
					aColorFrom: { size: 3, data: data.aColorFrom },
					aColorTo: { size: 3, data: data.aColorTo }
				}),
				program: new Program(gl, {
					vertex: grainVertex,
					fragment: grainFragment,
					depthTest: false,
					uniforms: {
						uSize: { value: [w, h] },
						uDpr: dpr,
						uTime: time,
						uMelt: melt,
						uFly: fly,
						uStep: { value: step }
					}
				})
			});
			cloud.frustumCulled = false;
			cloud.program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
			return cloud;
		});
		const draw = () =>
			clouds.forEach((scene, i) => renderer.render({ scene, clear: i === 0 }));

		const { canvas } = gl;
		const texts = [title(), button(), ...rest()];
		const stop = whileVisible(host, (now) => {
			time.value = now;
			if (scene.time() > HOLD - 0.3) draw();
		});
		const scene = gsap
			.timeline({ onComplete: end })
			// from here on the text is ours: the CSS that brings it back is for when we never come
			.set(texts, { animation: 'none' }, 0)
			.set(canvas, { opacity: 0 }, 0)
			.to(canvas, { opacity: 1, duration: 0.15 }, HOLD - 0.15)
			.to(mark, { opacity: 0, duration: 0.15 }, HOLD)
			.to(melt, { value: 1, duration: MELT, ease: 'power1.in' }, HOLD)
			.to(fly, { value: 1, duration: FLY, ease: 'none' }, HOLD + LOOSE)
			.to(rest(), { opacity: 1, duration: 0.7, stagger: 0.15 }, LANDED - 0.7)
			.to([title(), button()], { opacity: 1, duration: 0.35 }, LANDED - 0.1)
			.to(canvas, { opacity: 0, duration: 0.35 }, LANDED + 0.1);

		return () => {
			stop();
			scene.kill();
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
	.pouring {
		display: none;
		position: absolute;
		/* room below for the wax and the grains that fall past the text */
		inset: 0 0 -72px;
		place-items: center;
		pointer-events: none;
	}
	:global(.pour) .pouring {
		display: grid;
	}
	.pouring > :global(*) {
		grid-area: 1 / 1;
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
			width: min(76%, 520px, 42svh);
		}
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
