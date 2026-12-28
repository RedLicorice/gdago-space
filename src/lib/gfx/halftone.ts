import { gsap } from '#lib/motion.ts';

const CELL = 20; // css px between dots
const FULL = CELL * 0.75; // a bit over CELL / √2, where neighbouring dots leave no gap
const SPREAD = 1.6; // how far the wave lags between its origin and the farthest corner

/**
 * Cover the screen with dots of `colour` growing outwards from a point, call `swap` while
 * nothing else is visible, then shrink them away. It draws over the page rather than using a
 * view transition: WebKit rescales page snapshots, which reads as the page jumping.
 */
export function halftoneWipe(colour: string, x: number, y: number, swap: () => void) {
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	// lvh reaches under the iOS toolbar
	canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100lvh;z-index:100';
	document.body.append(canvas);
	const { clientWidth: w, clientHeight: h } = canvas;
	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	canvas.width = w * dpr;
	canvas.height = h * dpr;
	const ctx = canvas.getContext('2d')!;
	ctx.scale(dpr, dpr);
	ctx.fillStyle = colour;

	const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
	const wave = { at: 0 };
	const draw = (covering: boolean) => {
		ctx.clearRect(0, 0, w, h);
		ctx.beginPath();
		for (let cy = 0; cy < h + CELL; cy += CELL) {
			for (let cx = 0; cx < w + CELL; cx += CELL) {
				const late = (Math.hypot(cx - x, cy - y) / reach) * SPREAD;
				const grown = gsap.utils.clamp(0, 1, wave.at * (1 + SPREAD) - late);
				const r = FULL * (covering ? grown : 1 - grown);
				if (r < 0.3) continue;
				ctx.moveTo(cx + r, cy);
				ctx.arc(cx, cy, r, 0, Math.PI * 2);
			}
		}
		ctx.fill();
	};
	const timeline = gsap
		.timeline({ onComplete: () => canvas.remove() })
		.to(wave, { at: 1, duration: 0.45, ease: 'power1.in', onUpdate: draw, onUpdateParams: [true] })
		.call(() => {
			swap();
			// repainting the whole page takes a while: resume once it is on screen
			timeline.pause();
			requestAnimationFrame(() => requestAnimationFrame(() => timeline.play()));
		})
		.set(wave, { at: 0 })
		.to(wave, {
			at: 1,
			duration: 0.5,
			ease: 'power1.out',
			onUpdate: draw,
			onUpdateParams: [false]
		});
	return timeline;
}
