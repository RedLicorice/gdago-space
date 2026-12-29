/**
 * Where the hero's metal and the words around it are. There is no visible panel: both lie on the
 * page itself, on a canvas as large as the hero, and the words thin out before they reach the text.
 * Shared with the opening, which drives uReveal and uOpening. All lengths in css px.
 */
export const createPanel = () => ({
	uSize: { value: [1, 1] }, // its home: the box the metal is centred in
	uOrigin: { value: [0, 0] }, // bottom left corner of the home inside the canvas
	uKeep: { value: [0, 0, 0, 0] }, // the text, from the same corner: left, bottom, right, top
	uSpacing: { value: 18 }, // between rings
	uRadius: { value: 100 }, // of the metal, more or less: its corners stick out
	uOrbit: { value: 0 }, // rings from this one outwards wait while the opening is on
	uReveal: { value: 0 }, // 0..1 intro
	uOpening: { value: 0 }, // 1 while the opening is on
	/** How far from the middle a ring is drawn: the metal pushes the ones around it outwards. */
	ringAt(radius: number) {
		let r = radius;
		for (let i = 0; i < 8; i++)
			r = radius / (1 - 0.2 * Math.exp(-Math.max(r / this.uRadius.value - 1.05, 0) * 2.4));
		return r;
	}
});
export type Panel = ReturnType<typeof createPanel>;

/** The box around the lines of text in `nodes`, which may be narrower than the elements. */
function linesBox(nodes: HTMLElement[]) {
	const range = document.createRange();
	const boxes = nodes.map((node) => {
		range.selectNodeContents(node);
		return range.getBoundingClientRect();
	});
	return {
		left: Math.min(...boxes.map((b) => b.left)),
		top: Math.min(...boxes.map((b) => b.top)),
		right: Math.max(...boxes.map((b) => b.right)),
		bottom: Math.max(...boxes.map((b) => b.bottom))
	};
}

/** Measure the panel's home and the text to stay clear of, inside the canvas that draws it. */
export function placePanel(panel: Panel, home: DOMRect, canvas: DOMRect, text: HTMLElement[]) {
	const { width: w, height: h } = home;
	const keep = linesBox(text);
	panel.uSize.value = [w, h];
	panel.uOrigin.value = [home.left - canvas.left, canvas.bottom - home.bottom];
	panel.uKeep.value = [
		keep.left - home.left,
		home.bottom - keep.bottom,
		keep.right - home.left,
		home.bottom - keep.top
	];
	const side = Math.min(w, h);
	const spacing = Math.min(Math.max(side / 34, 15), 21);
	panel.uSpacing.value = spacing;
	panel.uRadius.value = Math.min(Math.max(side * 0.31, 84), 230);
	// the first ring clear of the metal's corners
	let ring = 2;
	while (panel.ringAt((ring + 0.5) * spacing) < panel.uRadius.value * 1.36) ring++;
	panel.uOrbit.value = ring * spacing;
}
