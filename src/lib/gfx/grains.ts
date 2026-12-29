/** A point of a drawing, in css px. */
export type Grain = [x: number, y: number];

const hasInk = (data: Uint8ClampedArray, pixel: number) => data[pixel * 4 + 3] > 127;

const pixels = (ctx: CanvasRenderingContext2D) =>
	ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;

/** How much of a drawing is ink, in css px. `scale` is its canvas px per css px. */
export function inkArea(ctx: CanvasRenderingContext2D, scale: number): number {
	const data = pixels(ctx);
	let n = 0;
	for (let i = 0; i < data.length / 4; i++) if (hasInk(data, i)) n++;
	return n / scale ** 2;
}

/** Cover the ink of a drawing with a square grid of grains, `step` css px apart. */
export function grainsOf(ctx: CanvasRenderingContext2D, scale: number, step: number): Grain[] {
	const { width, height } = ctx.canvas;
	const data = pixels(ctx);
	const out: Grain[] = [];
	for (let y = step / 2; y * scale < height; y += step)
		for (let x = step / 2; x * scale < width; x += step)
			if (hasInk(data, Math.floor(y * scale) * width + Math.floor(x * scale))) out.push([x, y]);
	return out;
}

/** For every pixel of a solid drawing, where the stroke it belongs to starts and ends vertically. */
export function strokes(ctx: CanvasRenderingContext2D, scale: number) {
	const { width, height } = ctx.canvas;
	const data = pixels(ctx);
	const top = new Uint16Array(width * height);
	const bottom = new Uint16Array(width * height);
	for (let x = 0; x < width; x++) {
		for (let y = 1; y < height; y++) {
			const i = y * width + x;
			top[i] = hasInk(data, i) && hasInk(data, i - width) ? top[i - width] : y;
		}
		for (let y = height - 2; y >= 0; y--) {
			const i = y * width + x;
			bottom[i] = hasInk(data, i) && hasInk(data, i + width) ? bottom[i + width] : y;
		}
	}
	/** Height of the stroke at a grain (css px), and how far down it the grain is: 0 top, 1 bottom. */
	return ([x, y]: Grain): [height: number, depth: number] => {
		const i = Math.floor(y * scale) * width + Math.floor(x * scale);
		const run = Math.max(bottom[i] - top[i], 1);
		return [run / scale, (Math.floor(y * scale) - top[i]) / run];
	};
}

/** Draw an element's text where the page shows it, one character at a time. */
export function traceText(ctx: CanvasRenderingContext2D, node: HTMLElement, origin: DOMRect) {
	const style = getComputedStyle(node);
	ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
	ctx.textBaseline = 'alphabetic';
	const ascent = ctx.measureText('x').fontBoundingBoxAscent;
	const range = document.createRange();
	const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
	while (texts.nextNode()) {
		const text = texts.currentNode as Text;
		for (let i = 0; i < text.length; i++) {
			if (!text.data[i].trim()) continue;
			range.setStart(text, i);
			range.setEnd(text, i + 1);
			const box = range.getBoundingClientRect();
			ctx.fillText(text.data[i], box.left - origin.left, box.top - origin.top + ascent);
		}
	}
}

/** The paths of an SVG file, in its own units. */
export async function pathsOf(url: string): Promise<Path2D[]> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${url}: ${response.status}`);
	const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
	return [...svg.querySelectorAll('path')].map((path) => new Path2D(path.getAttribute('d')!));
}
