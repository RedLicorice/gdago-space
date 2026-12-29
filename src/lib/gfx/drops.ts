export type Point = [x: number, y: number];

/**
 * Cut the drawn part of a canvas into `rows` x `cols` portions of equal weight and return the centre
 * of each, top to bottom and left to right. Two shapes cut the same way pair up portion by portion:
 * metal poured from one into the other hardly crosses itself.
 */
export function portions(canvas: HTMLCanvasElement, rows: number, cols: number): Point[] {
	const { width, height } = canvas;
	const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height);
	const ink: Point[] = [];
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 127) ink.push([x, y]);

	const out: Point[] = [];
	if (!ink.length) return out;
	const cut = (n: number, parts: number, i: number) => Math.floor((n * i) / parts);
	for (let r = 0; r < rows; r++) {
		const row = ink
			.slice(cut(ink.length, rows, r), cut(ink.length, rows, r + 1))
			.sort((a, b) => a[0] - b[0]);
		for (let c = 0; c < cols; c++) {
			const from = cut(row.length, cols, c);
			// the middle one of the portion, so a point never falls in a gap between two strokes
			out.push(row[Math.min(from + Math.floor((row.length / cols) * 0.5), row.length - 1)]);
		}
	}
	return out;
}

/** Number of drawn pixels. */
export function weight(canvas: HTMLCanvasElement): number {
	const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
	let n = 0;
	for (let i = 3; i < data.length; i += 4) if (data[i] > 127) n++;
	return n;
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
