import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { vertex } from './glsl.ts';

type Uniforms = Record<string, { value: unknown }>;

/** A canvas that fills `host`, for drawings made in a fragment shader. */
export function createStage(
	host: HTMLElement,
	maxPixels: number | (() => number),
	resized: () => void
) {
	const renderer = new Renderer({ alpha: true, premultipliedAlpha: true, depth: false });
	const { gl } = renderer;
	const geometry = new Triangle(gl);
	host.appendChild(gl.canvas);

	const observer = new ResizeObserver(() => {
		const { clientWidth: w, clientHeight: h } = host;
		if (!w || !h) return;
		const most = typeof maxPixels === 'number' ? maxPixels : maxPixels();
		renderer.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(most / (w * h)));
		renderer.setSize(w, h);
		resized();
	});
	observer.observe(host);

	return {
		renderer,
		gl,
		texture: (image: HTMLCanvasElement) =>
			new Texture(gl, { image, generateMipmaps: false, minFilter: gl.LINEAR }),
		mesh: (fragment: string, uniforms: Uniforms) =>
			new Mesh(gl, {
				geometry,
				program: new Program(gl, { vertex, fragment, uniforms, depthTest: false })
			}),
		dispose() {
			observer.disconnect();
			gl.getExtension('WEBGL_lose_context')?.loseContext();
			gl.canvas.remove();
		}
	};
}

/** A computed colour as WebGL wants it. */
export function rgb(color: string): number[] {
	// kept off the GPU: reading a pixel back from there stalls the page
	const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, 1, 1);
	return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((c) => c / 255);
}

/** Run `start` once the monospaced font can be drawn on a canvas. Returns a cleanup function. */
export function whenFontReady(start: () => () => void): () => void {
	let dispose = () => {};
	let gone = false;
	document.fonts.load("500 44px 'Geist Mono Variable'").then(() => {
		if (!gone) dispose = start();
	});
	return () => {
		gone = true;
		dispose();
	};
}

/**
 * The same, but not before `el` is within a screen of being seen. Preparing a stage keeps the page
 * busy for a while: those further down must not hold up the opening.
 */
export function whenNear(el: Element, start: () => () => void): () => void {
	let dispose = () => {};
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			dispose = whenFontReady(start);
		},
		{ rootMargin: '100% 0px' }
	);
	observer.observe(el);
	return () => {
		observer.disconnect();
		dispose();
	};
}
