<script lang="ts">
	import { onMount } from 'svelte';
	import { Geometry, Mesh, Program, RenderTarget } from 'ogl';
	import { gsap, whileVisible } from '#lib/motion.ts';
	import { portions, traceText, weight } from '#lib/gfx/drops.ts';
	import { MARK } from '#lib/gfx/mark.ts';
	import { dropFragment, dropVertex, metalFragment } from '#lib/gfx/pourShader.ts';
	import { createStage } from '#lib/gfx/stage.ts';

	/**
	 * The opening: the etched mark stands where the text goes, then melts. The steel becomes `title`,
	 * the red caret becomes `button`, `rest` fades in. app.html decides whether it plays, by putting
	 * the class `pour` on <html> before the first paint; if this script never runs, CSS shows the text.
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

	const HOLD = 1.1; // seconds the mark is left alone
	const MELT = 2.3;
	/** How each metal is cut into drops, and how many rows and columns of them travel as one blob. */
	const STEEL = { rows: 96, cols: 44, blob: [12, 11] };
	const RED = { rows: 24, cols: 36, blob: [24, 36] };
	/** Radius of a drop, in units of the square it stands for: neighbours close into a solid body. */
	const SPREAD = 1.9;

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
			document.fonts.load(`${size} 'Gdamasco Etched'`),
			document.fonts.load(`${size} 'Gdamasco'`)
		])
			.then(() => {
				// too late, or scrolled away: the text is what matters
				if (gone) return;
				if (getComputedStyle(title()).opacity !== '0' || window.scrollY > host.clientHeight) end();
				else dispose = pour(end);
			})
			// no font or no WebGL
			.catch(end);
		return end;
	});

	function pour(end: () => void): () => void {
		const box = host.getBoundingClientRect();
		const [w, h] = [box.width, box.height];

		// --- where the metal is, and where it goes
		const shape = (draw: (ctx: CanvasRenderingContext2D) => void) => {
			const canvas = document.createElement('canvas');
			canvas.width = Math.ceil(w);
			canvas.height = Math.ceil(h);
			draw(canvas.getContext('2d', { willReadFrequently: true })!);
			return canvas;
		};
		const part = (...paths: string[]) =>
			shape((ctx) => {
				const at = mark.getBoundingClientRect();
				ctx.translate(at.left - box.left, at.top - box.top);
				ctx.scale(at.width / 1120, at.height / 1120);
				ctx.translate(60, 60);
				for (const d of paths) ctx.fill(new Path2D(d));
			});
		const steelFrom = part(MARK.ring, MARK.chevron);
		const redFrom = part(MARK.caret);
		const steelTo = shape((ctx) => traceText(ctx, title(), box));
		const redTo = shape((ctx) => {
			const at = button().getBoundingClientRect();
			ctx.beginPath();
			ctx.roundRect(at.left - box.left, at.top - box.top, at.width, at.height, at.height / 2);
			ctx.fill();
		});

		const data = {
			from: [] as number[],
			to: [] as number[],
			blob: [] as number[],
			round: [] as number[]
		};
		const add = (a: HTMLCanvasElement, b: HTMLCanvasElement, cut: typeof STEEL, red: number) => {
			const { rows, cols, blob } = cut;
			const from = portions(a, rows, cols);
			const to = portions(b, rows, cols);
			if (!from.length || !to.length) return;
			const blobs = new Map<number, number[]>();
			const blobOf = (i: number) =>
				Math.floor(i / cols / blob[0]) * cols + Math.floor((i % cols) / blob[1]);
			from.forEach((p, i) => {
				const sum = blobs.get(blobOf(i)) ?? [0, 0, 0, 0, 0];
				[...p, ...to[i], 1].forEach((v, k) => (sum[k] += v));
				blobs.set(blobOf(i), sum);
			});
			const size = Math.sqrt((blob[0] * blob[1]) / Math.PI) / SPREAD;
			from.forEach((p, i) => {
				const [x0, y0, x1, y1, n] = blobs.get(blobOf(i))!;
				// rows and columns bent into a disc
				const u = (((i % cols) % blob[1]) + 0.5) / (blob[1] / 2) - 1;
				const v = ((Math.floor(i / cols) % blob[0]) + 0.5) / (blob[0] / 2) - 1;
				data.from.push(...p);
				data.to.push(...to[i]);
				data.blob.push(x0 / n, y0 / n, x1 / n, y1 / n);
				data.round.push(
					u * Math.sqrt(1 - (v * v) / 2) * size,
					v * Math.sqrt(1 - (u * u) / 2) * size,
					red
				);
			});
		};
		add(steelFrom, steelTo, STEEL, 0);
		add(redFrom, redTo, RED, 1);
		const radius = (canvas: HTMLCanvasElement, { rows, cols }: typeof STEEL) =>
			SPREAD * Math.sqrt(weight(canvas) / (rows * cols));

		// --- the two passes
		const stage = createStage(host, 2.4e6, () => {
			const { clientWidth, clientHeight } = host;
			// the text has moved under the metal: leave it to the page
			if (Math.abs(clientWidth - w) > 1 || Math.abs(clientHeight - h) > 1) return end();
			dpr.value = stage.renderer.dpr;
			field.setSize(stage.gl.canvas.width, stage.gl.canvas.height);
			draw();
		});
		const { gl, renderer } = stage;
		const field = new RenderTarget(gl, { depth: false });
		const color = (style: CSSStyleDeclaration, property: 'color' | 'backgroundColor') => {
			const ctx = document.createElement('canvas').getContext('2d')!;
			ctx.fillStyle = style[property];
			ctx.fillRect(0, 0, 1, 1);
			return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((c) => c / 255);
		};
		const dpr = { value: 1 };
		const time = { value: 0 };
		const melt = { value: 0 };
		const size = { value: [w, h] };
		const drops = new Mesh(gl, {
			mode: gl.POINTS,
			geometry: new Geometry(gl, {
				aFrom: { size: 2, data: new Float32Array(data.from) },
				aTo: { size: 2, data: new Float32Array(data.to) },
				aBlob: { size: 4, data: new Float32Array(data.blob) },
				aRound: { size: 3, data: new Float32Array(data.round) }
			}),
			program: new Program(gl, {
				vertex: dropVertex,
				fragment: dropFragment,
				depthTest: false,
				uniforms: {
					uSize: size,
					uDpr: dpr,
					uTime: time,
					uMelt: melt,
					uRadius: {
						value: [
							radius(steelFrom, STEEL),
							radius(steelTo, STEEL),
							radius(redFrom, RED),
							radius(redTo, RED)
						]
					}
				}
			})
		});
		drops.frustumCulled = false;
		drops.program.setBlendFunc(gl.ONE, gl.ONE);
		const metal = stage.mesh(metalFragment, {
			uSize: size,
			uDpr: dpr,
			uTime: time,
			uMelt: melt,
			uPitch: { value: (mark.getBoundingClientRect().width / 1120) * 50 },
			uSteel: { value: color(getComputedStyle(title()), 'color') },
			uRed: { value: color(getComputedStyle(button()), 'backgroundColor') },
			uRedLayer: { value: color(getComputedStyle(button(), '::before'), 'backgroundColor') },
			uField: { value: field.texture }
		});
		const draw = () => {
			renderer.render({ scene: drops, target: field });
			renderer.render({ scene: metal });
		};

		const { canvas } = gl;
		const texts = [title(), button(), ...rest()];
		const stop = whileVisible(host, (now) => {
			time.value = now;
			if (scene.time() > HOLD - 0.1) draw();
		});
		const scene = gsap
			.timeline({ onComplete: end })
			// from here on the text is ours: the CSS that brings it back is for when we never come
			.set(texts, { animation: 'none' }, 0)
			.set(canvas, { opacity: 0 }, 0)
			.to(canvas, { opacity: 1, duration: 0.25 }, HOLD)
			.to(mark, { opacity: 0, duration: 0.25 }, HOLD + 0.1)
			.to(melt, { value: 1, duration: MELT, ease: 'none' }, HOLD)
			.to(rest(), { opacity: 1, duration: 0.7, stagger: 0.15 }, HOLD + MELT * 0.74)
			.to([title(), button()], { opacity: 1, duration: 0.35 }, HOLD + MELT - 0.12)
			.to(canvas, { opacity: 0, duration: 0.35 }, HOLD + MELT + 0.12);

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
		/* room below for the drops that sag past the text */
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
