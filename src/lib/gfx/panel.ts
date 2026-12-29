/**
 * Where the hero's metal and the words around it are. There is no visible panel: both lie on the
 * page itself, on a canvas as large as the hero, and the words thin out before they reach the text.
 * Shared with the opening, which drives uReveal and uMetal. All lengths in css px.
 */
export const createPanel = () => ({
	uSize: { value: [1, 1] }, // its home: the box the metal is centred in
	uOrigin: { value: [0, 0] }, // bottom left corner of the home inside the canvas
	uKeep: { value: [0, 0, 0, 0] }, // the text, from the same corner: left, bottom, right, top
	uSpacing: { value: 18 }, // between rings
	uRadius: { value: 100 }, // of the metal, more or less: its corners stick out
	uReveal: { value: 0 }, // 0..1, the words come in
	uTime: { value: 0 }, // seconds
	uMetal: { value: -1 }, // -1 nothing, 0 the chevron of the mark, 1 the metal in its form
	uHeart: { value: [0, 0, 0.0022] } // the mark: middle and size of its units, in radii of the metal
});
export type Panel = ReturnType<typeof createPanel>;

/** The words thin out before the text and the edges of the hero. thinAt() below must agree. */
export const thinning = /* glsl */ `
// how few words there can be at a point measured from the home's bottom left corner. A curve around
// the metal, tight on the side of the text and loose on the others: no straight edge anywhere
float thinned(vec2 px) {
	vec2 middle = uSize * 0.5, p = px - middle;
	vec2 near = clamp(middle, uKeep.xy, uKeep.zw) - middle;
	float reach = max(length(near), uRadius * 1.5);
	float away = dot(p, near) / max(length(p) * length(near), 1.0);
	float limit = reach * (1.0 + 1.6 * (1.0 - smoothstep(-0.9, 0.55, away)));
	float text = length(max(max(uKeep.xy - px, px - uKeep.zw), 0.0));
	float edge = min(px.y + uOrigin.y, (uSize.y - px.y) * 2.0);
	return max(smoothstep(0.72, 1.12, length(p) / limit),
		1.0 - smoothstep(4.0, 34.0, text) * smoothstep(0.0, 90.0, edge));
}
// around: distance from the metal, in its radii
float shade(float around, float thin) {
	return (1.0 - 0.6 * thin) * (0.18 + 0.6 * smoothstep(-0.1, 0.45, around));
}`;

const smoothstep = (a: number, b: number, x: number) => {
	const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
	return t * t * (3 - 2 * t);
};
/** thinned() for the script that hands out the letters. */
export function thinAt(panel: Panel, x: number, y: number) {
	const [w, h] = panel.uSize.value;
	const [left, bottom, right, top] = panel.uKeep.value;
	const [px, py] = [x - w / 2, y - h / 2];
	const nx = Math.min(Math.max(w / 2, left), right) - w / 2;
	const ny = Math.min(Math.max(h / 2, bottom), top) - h / 2;
	const [far, near] = [Math.hypot(px, py), Math.hypot(nx, ny)];
	const reach = Math.max(near, panel.uRadius.value * 1.5);
	const away = (px * nx + py * ny) / Math.max(far * near, 1);
	const limit = reach * (1 + 1.6 * (1 - smoothstep(-0.9, 0.55, away)));
	const text = Math.hypot(Math.max(left - x, x - right, 0), Math.max(bottom - y, y - top, 0));
	const edge = Math.min(y + panel.uOrigin.value[1], (h - y) * 2);
	return Math.max(
		smoothstep(0.72, 1.12, far / limit),
		1 - smoothstep(4, 34, text) * smoothstep(0, 90, edge)
	);
}
/** The metal pushes the rings aside: where the circle of radius `r` ends up. */
export function pushed(panel: Panel, r: number) {
	const radius = panel.uRadius.value;
	let out = r;
	for (let i = 0; i < 24; i++)
		out = r / (1 - 0.2 * Math.exp(-Math.max(out / radius - 1.05, 0) * 2.4));
	return out;
}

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
	panel.uSpacing.value = Math.min(Math.max(side / 34, 15), 21);
	panel.uRadius.value = Math.min(Math.max(side * 0.31, 84), 230);
}
