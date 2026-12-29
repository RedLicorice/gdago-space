import { Geometry, Mesh, Program, type Texture } from 'ogl';

// The opening's letters. Everything turns around one point, the middle of the mark, where the metal
// is about to form. The mark is cut into cells along thin circles. From the first moment the cells
// come loose, along a front that turns with the words around it, and set off as short runs of
// letters: each goes round on its own circle, then leaves it along half an ellipse (a Hohmann
// transfer) that touches the circle where its place in the text is. There it slows down, as things
// do at the far end of an orbit, and every letter gives way to the piece of text it covers.
//
// The two drawings hold what to paint, not colours: red says how red, green how muted, blue whether
// it is a layer of the red steel.

type Point = [number, number];
export interface Drawing {
	canvas: HTMLCanvasElement;
	/** where it goes, in css px from the top left corner of the stage: left, top, width, height */
	box: [number, number, number, number];
}
interface Cell {
	r: number;
	/** clockwise from the top, as the words read */
	angle: number;
	/** half its width, in radians */
	half: number;
	ring: number;
	ink: number;
	red: number;
	muted: number;
}

const TAU = 2 * Math.PI;
const SAMPLES = 6; // across a cell, to see what is in it
const RATIO = 0.62; // width of a cell over its height
const RUN = 12; // letters that travel together, at most
const WEAR = 0.48; // of the whole time, until the last cell has come loose
const FLIGHT = [0.34, 0.48]; // of the whole time, for each run: the shortest and the longest

const vertex = /* glsl */ `
attribute vec2 corner;  // -0.5..0.5
attribute vec4 from;    // radius, angle, half width in radians, when it comes loose
attribute vec4 to;      // the same; last, how much ink it covers. Radius 0: a cell of the mark
attribute vec4 way;     // how far it goes on its circle, place in the phrase, a number of its own, how long it takes
attribute vec3 tint;    // red before, red after, muted after
uniform vec2 uCanvas;
uniform vec2 uMiddle;
uniform float uCell;
uniform float uFly;
varying vec2 vUv;
varying vec4 vCell;     // radius, angle, half width, 1 if it is a piece of a drawing
varying vec3 vTint;     // red, muted, opacity
varying float vIndex;
varying float vLanded;
varying vec2 vAt;       // from the middle, y down

const float PI = 3.1415927;
void main() {
	float t = uFly - from.w;
	bool mark = to.x == 0.0;
	float u = clamp(t / max(way.w, 1e-3), 0.0, 1.0);
	float r = from.x, angle = from.y, slope = 0.0, half_ = from.z;
	vLanded = 0.0;
	if (!mark) {
		float gone = (way.x + PI) * (1.0 - pow(1.0 - u, 1.75));
		float a = max(gone - way.x, 0.0);
		float e = (to.x - from.x) / (to.x + from.x);
		r = from.x * (1.0 + e) / (1.0 + e * cos(a));
		slope = e * sin(a) / (1.0 + e * cos(a));
		angle += gone;
		half_ = to.z;
		vLanded = smoothstep(0.93, 0.985, u + 0.045 * (way.z - 0.5));
	}
	vec2 out_ = vec2(sin(angle), -cos(angle)), along = vec2(-out_.y, out_.x);
	vec2 middle = out_ * r;
	// bigger on the way: up close they are words
	float size = 1.0 + 0.32 * smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(0.6, 0.95, u));
	bool piece = mark || vLanded > 0.0;
	vec2 at = corner * uCell;
	if (piece) {
		// a little wider than its cell: the fragment shader cuts it to measure
		at *= vec2(max(2.0 * half_ * r / uCell, ${RATIO}) * 1.4, 1.4);
	} else {
		at *= vec2(${RATIO}, 1.0) * size;
		along = normalize(along + out_ * slope);
	}
	vec2 down = vec2(-along.y, along.x);
	vAt = middle + along * at.x + down * at.y;
	vUv = corner + 0.5;
	if (piece) vUv = at / (vec2(${RATIO}, 1.0) * uCell) + 0.5;
	vCell = mark ? vec4(from.xyz, 1.0) : vec4(to.xyz, 0.0);
	vTint = vec3(mix(tint.x, tint.y, u), tint.z * u, smoothstep(0.0, 0.02, t) * mix(1.0, to.w, u));
	vIndex = way.y;
	bool shown = mark ? t < 0.0 : t > 0.0;
	gl_Position = shown
		? vec4((uMiddle + vAt) / uCanvas * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0)
		: vec4(2.0, 2.0, 0.0, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uMiddle;
uniform float uCell;
uniform sampler2D uMark;
uniform vec4 uMarkBox;
uniform sampler2D uText;
uniform vec4 uTextBox;
uniform sampler2D uPhrase;
uniform float uPhraseLen;
uniform vec3 uSteel;
uniform vec3 uMuted;
uniform vec3 uRed;
uniform vec3 uLayer;
varying vec2 vUv;
varying vec4 vCell;
varying vec3 vTint;
varying float vIndex;
varying float vLanded;
varying vec2 vAt;

const float TAU = 6.2831853;
vec4 look(sampler2D drawing, vec4 box) {
	vec2 uv = (uMiddle + vAt - box.xy) / box.zw;
	vec2 on = step(0.0, uv) * step(uv, vec2(1.0));
	vec4 c = texture2D(drawing, vec2(uv.x, 1.0 - uv.y)) * on.x * on.y;
	vec3 what = c.rgb / max(c.a, 1e-4);
	vec3 color = mix(mix(uSteel, uMuted, what.g), mix(uRed, uLayer, what.b), what.r);
	return vec4(color, 1.0) * c.a;
}
void main() {
	vec4 piece = vec4(0.0);
	if (vCell.w > 0.5 || vLanded > 0.0) {
		float off = mod(atan(vAt.x, -vAt.y) - vCell.y + 0.5 * TAU, TAU) - 0.5 * TAU;
		float inside = step(abs(length(vAt) - vCell.x), 0.5 * uCell) * step(abs(off), vCell.z);
		piece = (vCell.w > 0.5 ? look(uMark, uMarkBox) : look(uText, uTextBox)) * inside;
	}
	if (vCell.w > 0.5) { gl_FragColor = piece; return; }
	vec2 on = step(0.0, vUv) * step(vUv, vec2(1.0));
	float glyph = texture2D(uPhrase, vec2((vIndex + clamp(vUv.x, 0.0, 1.0)) / uPhraseLen, vUv.y)).r;
	vec3 color = mix(mix(uSteel, uMuted, vTint.y), uRed, vTint.x);
	gl_FragColor = mix(vec4(color, 1.0) * glyph * vTint.z * on.x * on.y, piece, vLanded);
}`;

/** The cells of the circles around `middle` that have some of the drawing in them. */
function cellsOf(
	{ canvas, box: [left, top, width, height] }: Drawing,
	middle: Point,
	size: number
) {
	const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
	const [sx, sy] = [canvas.width / width, canvas.height / height];
	const [x0, y0] = [middle[0] - left, middle[1] - top];
	const dx = [x0, width - x0];
	const dy = [y0, height - y0];
	const nearest = Math.hypot(Math.max(-dx[0], -dx[1], 0), Math.max(-dy[0], -dy[1], 0));
	const farthest = Math.hypot(Math.max(...dx.map(Math.abs)), Math.max(...dy.map(Math.abs)));
	const cells: Cell[] = [];
	for (let ring = Math.floor(nearest / size); ring * size < farthest; ring++) {
		const count = Math.floor((TAU * (ring + 0.5)) / RATIO);
		const half = TAU / count / 2;
		for (let i = 0; i < count; i++) {
			const angle = (2 * i + 1) * half;
			let [ink, red, muted] = [0, 0, 0];
			for (let j = 0; j < SAMPLES ** 2; j++) {
				const r = (ring + ((j % SAMPLES) + 0.5) / SAMPLES) * size;
				const a = angle + ((2 * Math.floor(j / SAMPLES) + 1) / SAMPLES - 1) * half;
				const x = Math.floor((x0 + r * Math.sin(a)) * sx);
				const y = Math.floor((y0 - r * Math.cos(a)) * sy);
				if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) continue;
				const k = (y * canvas.width + x) * 4;
				const alpha = data[k + 3] / 255 / SAMPLES ** 2;
				ink += alpha;
				red += (alpha * data[k]) / 255;
				muted += (alpha * data[k + 1]) / 255;
			}
			if (ink > 0.002)
				cells.push({
					r: (ring + 0.5) * size,
					angle,
					half,
					ring,
					ink,
					red: red / ink,
					muted: muted / ink
				});
		}
	}
	return cells;
}

/** Neighbours on a circle, a few at a time. */
function runsOf(cells: Cell[]): Cell[][] {
	const runs: Cell[][] = [];
	let run: Cell[] = [];
	for (const cell of cells) {
		const last = run.at(-1);
		const next =
			last?.ring === cell.ring &&
			cell.angle - last.angle < cell.half * 5 &&
			last.red > 0.5 === cell.red > 0.5;
		if (!next || run.length === RUN) runs.push((run = []));
		run.push(cell);
	}
	return runs;
}

const turn = (angle: number) => ((angle % TAU) + TAU) % TAU;

/** `size` is the height of a letter, in css px like everything else. */
export function createLetters(
	gl: Mesh['gl'],
	{
		canvas,
		middle,
		size,
		mark,
		text
	}: {
		canvas: Point;
		middle: Point;
		size: number;
		mark: Drawing;
		text: Drawing;
	},
	uniforms: Record<string, { value: unknown }>,
	picture: (canvas: HTMLCanvasElement) => Texture,
	phrase: { texture: Texture; length: number }
) {
	const before = cellsOf(mark, middle, size);
	const reach = Math.max(...before.map((cell) => cell.r));
	const heart = Math.min(...before.map((cell) => cell.r));
	// the front has two arms that turn as the words do, and works its way in
	const turnOf = ([{ r, angle }]: Cell[]) =>
		0.8 * (1 - (r - heart) / (reach - heart)) -
		0.22 * Math.cos(2 * angle - r / (reach * 0.3)) +
		0.45 * Math.random();
	const sources = runsOf(before)
		.flatMap((run) => {
			// shorter than a run of text: the mark crumbles, it doesn't come off in strips
			const parts: Cell[][] = [];
			for (let i = 0; i < run.length; i += 4) parts.push(run.slice(i, i + 4));
			return parts;
		})
		.map((run) => ({ run, turn: turnOf(run) }))
		.sort((a, b) => a.turn - b.turn)
		.map(({ run }, i, { length }) => ({ run, at: (WEAR * i) / length }));

	const [from, to, way, tint] = [[], [], [], []] as number[][];
	for (const { run, at } of sources)
		for (const cell of run) {
			from.push(cell.r, cell.angle, cell.half, at + 0.015 * Math.random());
			to.push(0, 0, 0, 0);
			way.push(0, 0, 0, 0);
			tint.push(0, 0, 0);
		}

	// far ones first, so that nothing flies over text that is already there
	const places = runsOf(cellsOf(text, middle, size));
	const spread = Math.max(...places.map(([{ r }]) => r)) - Math.min(...places.map(([{ r }]) => r));
	const targets = places
		.map((run) => ({ run, order: run[0].r + 0.55 * spread * Math.random() }))
		.sort((a, b) => b.order - a.order)
		.map(({ run }) => run);
	for (const red of [true, false]) {
		const start = sources.filter(({ run }) => run[0].red > 0.5 === red);
		const end = targets.filter((run) => run[0].red > 0.5 === red);
		end.forEach((run, i) => {
			// of the few that leave about now, the one with the shortest way
			const middleOf = Math.floor((i / end.length) * start.length);
			const [best] = start
				.slice(middleOf, middleOf + 14)
				.map((source) => ({
					...source,
					circle: turn(run[0].angle - Math.PI - source.run[0].angle - 0.5) + 0.5
				}))
				.sort((a, b) => a.circle - b.circle);
			if (!best) return;
			const [first] = best.run;
			const long = FLIGHT[0] + (FLIGHT[1] - FLIGHT[0]) * Math.random();
			const leaves = best.at + (1 - WEAR - 0.02 - long) * Math.random();
			run.forEach((cell, j) => {
				// spread along both circles, letter after letter
				const angle = first.angle + j * 2 * first.half;
				const circle = best.circle + (cell.angle - run[0].angle) - j * 2 * first.half;
				from.push(first.r, angle, first.half, leaves);
				to.push(cell.r, turn(cell.angle), cell.half, Math.min(0.4 + cell.ink * 1.4, 1));
				way.push(circle, j + ((cell.ring * 7) % phrase.length), Math.random(), long);
				tint.push(first.red, cell.red, cell.muted);
			});
		});
	}
	for (let i = 1; i < way.length; i += 4) way[i] %= phrase.length;

	const instanced = (size: number, data: number[]) => ({
		size,
		data: new Float32Array(data),
		instanced: 1
	});
	const geometry = new Geometry(gl, {
		corner: { size: 2, data: new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]) },
		from: instanced(4, from),
		to: instanced(4, to),
		way: instanced(4, way),
		tint: instanced(3, tint)
	});
	const program = new Program(gl, {
		vertex,
		fragment,
		transparent: true,
		depthTest: false,
		cullFace: false,
		uniforms: {
			...uniforms,
			uCanvas: { value: canvas },
			uMiddle: { value: middle },
			uCell: { value: size },
			uMark: { value: picture(mark.canvas) },
			uMarkBox: { value: mark.box },
			uText: { value: picture(text.canvas) },
			uTextBox: { value: text.box },
			uPhrase: { value: phrase.texture },
			uPhraseLen: { value: phrase.length }
		}
	});
	program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	return new Mesh(gl, { geometry, program, mode: gl.TRIANGLE_STRIP, frustumCulled: false });
}
