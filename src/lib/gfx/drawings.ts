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
