import { Geometry, Mesh, Program, type Texture } from 'ogl';
import { common, letterRatio, ringCount, ringSeat, seats } from './glsl.ts';
import { pushed, thinAt, thinning, type Panel } from './panel.ts';

// The opening's letters. Nothing on screen comes from nowhere: the mark is cut into cells, each cell
// turns into letters, and those letters are all there is, the words around the metal and the text.
// They leave from the rim of the mark inwards, the first ones go farthest, and they all go round
// together, in one orbit that slows down until each letter is in its seat. There a letter of the
// text turns into the piece of text it covers; one of a ring is already the letter heroShader.ts
// draws there from then on. The chevron stays, and becomes the metal.
//
// The two drawings hold what to paint, not colours: red says how red, green how muted, blue whether
// it is a layer of the red steel. Red and green together are the words on it.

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
const RUN = 8; // letters that travel together, at most
const WEAR = 0.42; // of the whole time, until the last cell has come loose
const REST = 0.95; // of the whole time, when the orbit stops
const JOIN = 0.45; // of its own time, until a letter goes round as fast as the orbit
const SPIN = 5.5; // radians the orbit goes round, near the mark

const TEXT = 0; // what a letter turns into
const SEAT = 1; // a letter of the rings
const DUST = 2; // nothing: it wears away
const HEART = 3; // the chevron, whole: `from` is its middle and size
const CHEVRON = [-94, 0, 308, 436]; // the same in units of the mark, clear of the rest of it

const vertex = /* glsl */ `
attribute vec2 corner;  // -0.5..0.5, y outwards
attribute vec4 from;    // cell of the mark: radius, angle, half its width in radians; when it leaves
attribute vec4 to;      // seat: radius, angle (its index, on a ring), half its width; height
attribute vec4 way;     // place in the phrase, what it turns into, how long it takes;
                        // last, its ring, or for the text how far it trails along the orbit
attribute vec4 tint;    // red before, red after, muted after, ink after
uniform vec2 uCanvas;
uniform vec2 uMiddle;
uniform float uCell;
uniform float uFly;
uniform float uSeats;   // 0 once the rings are drawn by heroShader.ts
uniform vec2 uSize;
uniform vec2 uOrigin;
uniform vec4 uKeep;
uniform float uRadius;
uniform float uMetal;
uniform float uTime;
varying vec2 vUv;
varying vec2 vBefore;   // the point of the mark it was, from the middle, y down
varying vec2 vAfter;    // the point of the text it will be
varying vec4 vHow;      // mark, text, opacity, 1 a letter 0 a dot
varying vec2 vTint;     // red, muted
varying float vIndex;

${common}
${seats}
${thinning}
vec2 polar(float r, float angle) { return r * vec2(sin(angle), -cos(angle)); }
void main() {
	bool seat = way.y == ${SEAT}.0, text = way.y == ${TEXT}.0;
	float u = clamp((uFly - from.w) / max(way.z, 1e-3), 0.0, 1.0);
	float e = u * u * (3.0 - 2.0 * u);
	float r = mix(from.x, to.x, e);
	// the one orbit: every letter is as far behind its seat as the orbit still has to turn
	float home = seat ? TAU * ((to.y + 0.5) / ringCount(way.w) + ringTurn(way.w)) : to.y;
	float turns = ${SPIN} / (1.0 + 0.25 * to.x / uRadius) * (text ? 1.0 + way.w : 1.0);
	float joins = from.w + ${JOIN} * way.z;
	float left = max(1.0 - max(uFly, joins) / ${REST}, 0.0);
	float angle = home - turns * pow(left, 2.5);
	if (u < ${JOIN}) {
		// from rest to the speed of the orbit, never backwards
		float s = u / ${JOIN};
		float speed = turns * 2.5 / ${REST} * pow(left, 1.5) * ${JOIN} * way.z;
		angle = mix(from.y, angle, s * s * (3.0 - 2.0 * s)) + speed * s * s * (s - 1.0);
	}

	float wide = mix(from.z * from.x, to.z * to.x, e);
	float high = mix(uCell, to.w, e);
	float size = text ? 1.0 + 0.6 * e * (1.0 - e) : way.y == ${DUST}.0 ? 1.0 - smoothstep(0.1, 0.8, u) : 1.0;
	// a hair larger while it is a piece of a drawing, to leave no cracks between the cells
	vec4 how = vec4(1.1 * (1.0 - smoothstep(0.0, 0.3, u)), 0.0, 1.0, 1.0);
	if (text) how.yz = vec2(1.1 * smoothstep(0.0, 0.14, uFly - 0.74 - 0.1 * hash(way.xw)), mix(1.0, tint.w, e));
	vec2 c = corner * (1.0 + 0.1 * min(max(how.x, how.y), 1.0));
	vec2 at = polar(r + c.y * high * size, angle + 2.0 * c.x * wide * size / max(r, 1.0));

	vUv = c + 0.5;
	vBefore = polar(from.x + c.y * uCell, from.y + 2.0 * c.x * from.z);
	vAfter = polar(to.x + c.y * to.w, to.y + 2.0 * c.x * to.z);
	vIndex = way.x;
	vTint = vec2(mix(tint.x, tint.y, e), tint.z * e);
	if (seat) {
		float thin = thinned(vec2(to.x * sin(home), to.x * cos(home)) + uSize * 0.5);
		how.w = mix(1.0, ringWord(to.y, way.w, thin), e);
		how.z = mix(1.0, shade(to.x / uRadius - 1.05, thin) * mix(1.0 - thin, 1.0, how.w), e) * uSeats;
	}
	if (way.y == ${HEART}.0) {
		at = vBefore = from.xy + corner * from.zw;
		how = vec4(1.1, 0.0, 1.0 - smoothstep(0.08, 0.25, uMetal), 1.0);
	}
	vHow = how;
	gl_Position = vec4((uMiddle + at) / uCanvas * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uMiddle;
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
uniform vec3 uLabel;
varying vec2 vUv;
varying vec2 vBefore;
varying vec2 vAfter;
varying vec4 vHow;
varying vec2 vTint;
varying float vIndex;

vec4 look(sampler2D drawing, vec4 box, vec2 p) {
	vec2 uv = (uMiddle + p - box.xy) / box.zw;
	vec2 on = step(0.0, uv) * step(uv, vec2(1.0));
	vec4 c = texture2D(drawing, vec2(uv.x, 1.0 - uv.y)) * on.x * on.y;
	vec3 what = c.rgb / max(c.a, 1e-4);
	vec3 color = mix(mix(uSteel, uMuted, what.g), mix(mix(uRed, uLayer, what.b), uLabel, what.g), what.r);
	return vec4(color, 1.0) * c.a;
}
void main() {
	float glyph = texture2D(uPhrase, vec2((vIndex + vUv.x) / uPhraseLen, vUv.y)).r;
	float dotted = 0.4 * smoothstep(0.13, 0.05, length((vUv - 0.5) * vec2(${letterRatio}, 1.0)));
	vec4 c = vec4(mix(mix(uSteel, uMuted, vTint.y), uRed, vTint.x), 1.0) * mix(dotted, glyph, vHow.w);
	// the letter uncovers the piece from the outer edge inwards, never half of each
	if (vHow.x > max(vUv.y, 0.0)) c = look(uMark, uMarkBox, vBefore);
	c *= vHow.z;
	if (vHow.y > max(vUv.y, 0.0)) c = look(uText, uTextBox, vAfter);
	gl_FragColor = c;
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

/** A letter's seat, ready for the shader. */
interface Seat {
	to: [number, number, number, number];
	/** its ring, or how far it trails */
	last: number;
	/** radius and angle once everything has stopped */
	r: number;
	angle: number;
	index: number;
	kind: number;
	tint: [number, number, number];
}

/** The letters of the rings, as heroShader.ts draws them, a few neighbours at a time. */
function ringSeats(panel: Panel, [width, height]: Point, middle: Point, time: number): Seat[][] {
	const [w, h] = panel.uSize.value;
	const spacing = panel.uSpacing.value;
	const least = panel.uRadius.value * 0.85;
	const farthest = Math.hypot(
		Math.max(middle[0], width - middle[0]),
		Math.max(middle[1], height - middle[1])
	);
	const runs: Seat[][] = [];
	for (let ring = 2; ring * spacing < farthest; ring++) {
		const [inside, outside] = [ring, ring + 1].map((n) => pushed(panel, n * spacing));
		const r = (inside + outside) / 2;
		if (r < least) continue;
		const count = ringCount(ring);
		let run: Seat[] = [];
		for (let index = 0; index < count; index++) {
			const angle = ringSeat(ring, index, time);
			const [x, y] = [r * Math.sin(angle), r * Math.cos(angle)];
			const seen = Math.abs(middle[0] + x - width / 2) < width / 2 + 2 * spacing;
			if (!seen || thinAt(panel, w / 2 + x, h / 2 + y) >= 1) {
				run = [];
				continue;
			}
			if (!run.length || run.length === RUN) runs.push((run = []));
			run.push({
				to: [r, index, Math.PI / count, outside - inside],
				r,
				angle,
				index,
				kind: SEAT,
				last: ring,
				tint: [0, 0, 1]
			});
		}
	}
	return runs;
}

/** `size` is the height of a cell, in css px like everything else. */
export function createLetters(
	gl: Mesh['gl'],
	{
		panel,
		seconds,
		canvas,
		middle,
		size,
		mark,
		text
	}: {
		panel: Panel;
		/** how long uFly takes from 0 to 1 */
		seconds: number;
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
	const [from, to, way, tint] = [[], [], [], []] as number[][];
	const add = (cell: Cell, angle: number, leaves: number, seat: Seat, long: number) => {
		from.push(cell.r, angle, cell.half, leaves);
		to.push(...seat.to);
		way.push(seat.index % phrase.length, seat.kind, long, seat.last);
		tint.push(cell.red, ...seat.tint);
	};
	const still = (cell: Cell, kind: number, last = 0): Seat => ({
		to: [cell.r, cell.angle, cell.half, size],
		r: cell.r,
		angle: cell.angle,
		index: cell.ring * 7 + Math.round(cell.angle / cell.half / 2),
		kind,
		last,
		tint: [cell.red, cell.muted, Math.min(0.4 + cell.ink * 1.4, 1)]
	});
	// as in the vertex shader
	const behind = (r: number, fly: number, trail = 0) =>
		((1 + trail) * SPIN * Math.max(1 - fly / REST, 0) ** 2.5) /
		(1 + (0.25 * r) / panel.uRadius.value);

	const cells = cellsOf(mark, middle, size);
	const isHeart = (cell: Cell) => cell.red < 0.5 && cell.r < 300 * unit;
	const [markLeft, markTop, wide] = mark.box;
	const unit = wide / 1120;
	from.push(
		markLeft + wide / 2 - middle[0] + CHEVRON[0] * unit,
		markTop + wide / 2 - middle[1] + CHEVRON[1] * unit,
		CHEVRON[2] * unit,
		CHEVRON[3] * unit
	);
	to.push(1, 0, 0, 0);
	way.push(0, HEART, 1, 0);
	tint.push(0, 0, 0, 1);
	const loose = cells.filter((cell) => !isHeart(cell));
	const reach = Math.max(...loose.map(({ r }) => r));
	// the front has two arms that turn as the words do, and works its way in
	const depth = ([{ r, angle }]: Cell[], swirl: number) =>
		1 - r / reach - swirl * Math.cos(2 * angle - r / (reach * 0.3)) + 0.75 * swirl * Math.random();
	const time = panel.uTime.value;
	const texts = runsOf(cellsOf(text, middle, size));
	const angles = texts.map(([{ angle }]) => angle);
	const [first, last] = [Math.min(...angles), Math.max(...angles)];
	const seated: Seat[][] = [
		...ringSeats(panel, canvas, middle, time + seconds),
		...texts.map((run) => {
			// those behind trail further: words on the same circle never overtake each other
			const { ring, angle } = run[0];
			const trail = (0.9 * (last - angle)) / (last - first) + 0.35 * ((ring * 0.618) % 1);
			return run.map((cell) => still(cell, TEXT, trail));
		})
	];
	const spread = Math.max(...seated.map(([{ r }]) => r)) - reach;

	for (const red of [true, false]) {
		const sources = runsOf(loose.filter((cell) => cell.red > 0.5 === red))
			.map((run) => ({ run, order: depth(run, red ? 0.02 : 0.16), uses: 0 }))
			.sort((a, b) => a.order - b.order);
		const seats = seated
			.filter(([seat]) => seat.tint[0] > 0.5 === red)
			.map((run) => ({ run, order: run[0].r + 0.4 * spread * Math.random() }))
			.sort((a, b) => b.order - a.order);
		if (!sources.length) continue;
		if (red && seats.length) {
			// they all come from one side: set off so that the first ones have a short way to go round
			const [seat] = seats[0].run;
			for (const { run } of seats) for (const each of run) each.last *= 0.3;
			const joins = 0.4;
			const lag = turn(
				seat.angle - behind(seat.r, joins, seat.last) - sources[0].run[0].angle - 1.6
			);
			const more = lag / behind(seat.r, joins);
			for (const { run } of seats) for (const each of run) each.last += more;
		}
		const used = new Set<Cell>();
		seats.forEach(({ run }, i) => {
			const leaves = (WEAR * i) / seats.length;
			const long = (0.93 - leaves) * (0.8 + 0.2 * Math.random());
			// the cells it comes from: near the front, not taken yet, with the shortest way to go round
			const joins = leaves + JOIN * long;
			const late = behind(run[0].r, joins, run[0].kind === TEXT ? run[0].last : 0);
			const passes = run[0].angle - late;
			// less than this and it would have to back up to reach the speed of the orbit
			const least = (late * 2.5 * JOIN * long) / Math.max(REST - joins, 0.01) / 3;
			const way = ({ run: [cell] }: (typeof sources)[0]) =>
				turn(passes - cell.angle - least) + least;
			const front = Math.floor((i / seats.length) * sources.length);
			const near = sources.slice(Math.max(front - (red ? 1 : 6), 0), front + (red ? 3 : 18));
			const best = near.reduce((a, b) => (a.uses * 3 + way(a) <= b.uses * 3 + way(b) ? a : b));
			const round = way(best);
			best.uses++;
			run.forEach((seat, j) => {
				const cell = best.run[Math.floor((j * best.run.length) / run.length)];
				used.add(cell);
				// the angle it is seen at, a whole number of turns away: always the same way round
				const start = seat.angle - late - round;
				const angle = cell.angle + TAU * Math.round((start - cell.angle) / TAU);
				// a ring turns meanwhile: its letters count from where they are now
				const now = seat.kind === SEAT ? ringSeat(seat.last, seat.index, time) : seat.angle;
				const turns = seat.kind === SEAT ? TAU * Math.round((now - seat.angle) / TAU) : 0;
				add(cell, angle + turns, leaves + 0.012 * Math.random(), seat, long);
			});
		});
		sources.forEach(({ run }, i) => {
			const leaves = (WEAR * i) / sources.length;
			for (const cell of run) {
				if (used.has(cell)) continue;
				const seat = still(cell, DUST);
				seat.to[0] = cell.r * 1.25;
				seat.to[1] = cell.angle + behind(seat.to[0], leaves + 0.1) + 0.4;
				add(cell, cell.angle, leaves, seat, 0.25);
			}
		});
	}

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
		tint: instanced(4, tint)
	});
	const program = new Program(gl, {
		vertex,
		fragment,
		transparent: true,
		depthTest: false,
		cullFace: false,
		uniforms: {
			...panel,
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
