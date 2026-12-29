import { Geometry, Mesh, Program, type Texture } from 'ogl';
import { letterRatio } from './glsl.ts';
import type { Panel } from './panel.ts';

// Words that change orbit, the way a spacecraft does. Each line starts on one of the rings around
// the metal. On the far side it speeds up and leaves the ring along its tangent, on half an ellipse
// with the metal in its focus (a Hohmann transfer); the ellipse touches a circle around the mark,
// and there the line goes on, round the mark, until its letters are lost among the mark's own.
// All lines turn the same way and their ellipses lie one inside the other: they never cross.

type Point = [number, number];

const MOST_LINES = 6;
const LONGEST = 80; // letters in a line
const LOST = [4, 44]; // letters after the arrival, from the first to vanish to the last
const LATE = 0.16; // of the whole time, between the first line to leave and the last

const vertex = /* glsl */ `
attribute vec2 corner;     // -0.5..0.5
attribute vec4 place;      // middle, y down, and which way it reads
attribute vec3 letter;     // height, opacity, place in the phrase
uniform vec2 uCanvas;
varying vec2 vUv;
varying float vOpacity;
varying float vIndex;
void main() {
	vec2 at = corner * vec2(${letterRatio}, 1.0) * letter.x;
	vec2 p = place.xy + place.zw * at.x + vec2(place.w, -place.z) * at.y;
	vUv = corner + 0.5;
	vOpacity = letter.y;
	vIndex = letter.z;
	gl_Position = vec4(p / uCanvas * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;
const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uPhrase;
uniform float uPhraseLen;
uniform vec3 uInk;
varying vec2 vUv;
varying float vOpacity;
varying float vIndex;
void main() {
	float glyph = texture2D(uPhrase, vec2((floor(vIndex + 0.5) + vUv.x) / uPhraseLen, vUv.y)).r;
	gl_FragColor = vec4(uInk, 1.0) * glyph * vOpacity;
}`;

/** One line's way, measured in letters: 0 is where it leaves its ring. */
interface Way {
	points: { x: number; y: number; size: number; at: number }[];
	arrival: number;
	letters: number;
}

/** `middle` of the metal and `mark` in css px from the top left corner of the canvas, y down. */
function wayOf(
	ring: number,
	panel: Panel,
	middle: Point,
	mark: Point,
	orbit: number,
	phrase: number
): Way {
	const spacing = panel.uSpacing.value;
	const [dx, dy] = [mark[0] - middle[0], mark[1] - middle[1]];
	const apart = Math.hypot(dx, dy);
	const [ax, ay] = [dx / apart, dy / apart];
	// clockwise, the way the words read
	const near = panel.ringAt((ring + 0.5) * spacing);
	const far = apart - orbit;
	const from = (centre: Point, r: number, angle: number, side: 1 | -1): Point => {
		const [u, v] = [-Math.cos(angle) * r, Math.sin(angle) * r * side];
		return [centre[0] + ax * u - ay * v, centre[1] + ay * u + ax * v];
	};

	const points: Way['points'] = [];
	let last: Point | undefined;
	let at = 0;
	const add = ([x, y]: Point, size: number) => {
		if (last) at += Math.hypot(x - last[0], y - last[1]) / (size * letterRatio);
		points.push({ x, y, size, at });
		last = [x, y];
	};
	const STEP = 0.02; // radians
	for (let a = -2 * Math.PI; a < 0; a += STEP) add(from(middle, near, a, -1), spacing);
	const leaves = at;
	// the ellipse's nearest and farthest points are on the two circles
	const e = (far - near) / (far + near);
	for (let a = 0; a < Math.PI; a += STEP) {
		const r = (near * (1 + e)) / (1 + e * Math.cos(a));
		const done = a / Math.PI;
		add(from(middle, r, a, -1), spacing * (1 - 0.42 * done * done * (3 - 2 * done)));
	}
	const arrival = at - leaves;
	// the same way on, which is the opposite way around the mark
	for (let a = 0; a < 2 * Math.PI; a += STEP) add(from(mark, orbit, a, 1), spacing * 0.58);
	for (const point of points) point.at -= leaves;
	const round = (2 * Math.PI * near) / (spacing * letterRatio);
	return {
		points,
		arrival,
		letters: Math.max(Math.floor(Math.min(round, LONGEST) / phrase), 1) * phrase
	};
}

/** The lines of words, for a stage whose canvas is `width` x `height` css px. */
export function createTransfer(
	gl: Mesh['gl'],
	[width, height]: Point,
	panel: Panel,
	middle: Point,
	mark: Point,
	reach: number,
	phrase: { value: Texture },
	length: number,
	ink: number[]
) {
	const spacing = panel.uSpacing.value;
	const first = Math.ceil(panel.uOrbit.value / spacing);
	const apart = Math.hypot(mark[0] - middle[0], mark[1] - middle[1]);
	// around the mark, but not so wide that the ellipses would cut through the rings they left
	const orbit = Math.min(reach * 1.25, apart - panel.ringAt((first + 0.5) * spacing) * 1.1);
	const ways: Way[] = [];
	for (let i = 0; i < MOST_LINES; i++) {
		// outer rings go to inner orbits, so that no line crosses another
		const way = wayOf(first + i, panel, middle, mark, orbit - i * spacing * 0.8, length);
		const inside = way.points.every(
			({ x, y, at }) =>
				at < 0 || at > way.arrival + LOST[1] || (x > 6 && x < width - 6 && y > 6 && y < height - 6)
		);
		if (!inside && i > 1) break;
		ways.push(way);
	}

	const count = ways.reduce((n, way) => n + way.letters, 0);
	const place = new Float32Array(count * 4);
	const letter = new Float32Array(count * 3);
	const geometry = new Geometry(gl, {
		corner: { size: 2, data: new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]) },
		place: { size: 4, data: place, instanced: 1 },
		letter: { size: 3, data: letter, instanced: 1 }
	});
	const program = new Program(gl, {
		vertex,
		fragment,
		transparent: true,
		depthTest: false,
		cullFace: false,
		uniforms: {
			uCanvas: { value: [width, height] },
			uPhrase: phrase,
			uPhraseLen: { value: length },
			uInk: { value: ink }
		}
	});
	const mesh = new Mesh(gl, { geometry, program, mode: gl.TRIANGLE_STRIP, frustumCulled: false });

	/** Put every letter where it is at `time`, 0..1. */
	const move = (time: number) => {
		let n = 0;
		const seen = (panel.uReveal.value * 2.2 * Math.hypot(width, height)) / 2;
		ways.forEach(({ points, arrival, letters }, line) => {
			const late = (LATE * line) / Math.max(ways.length - 1, 1);
			const t = Math.min(Math.max((time - late) / (1 - LATE), 0), 1);
			const head = (arrival + letters + LOST[1]) * t * (0.6 + 0.4 * t);
			let k = points.length - 2;
			for (let j = 0; j < letters; j++, n++) {
				const at = head - j;
				while (k > 0 && points[k].at > at) k--;
				const [a, b] = [points[k], points[k + 1]];
				const f = Math.min((at - a.at) / (b.at - a.at), 1);
				const [x, y] = [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
				const run = Math.hypot(b.x - a.x, b.y - a.y) || 1;
				place.set([x, y, (b.x - a.x) / run, (b.y - a.y) / run], n * 4);
				// each letter is lost at a moment of its own
				const own = (Math.sin((j + 1) * 78.23 + line * 12.99) * 43758.5) % 1;
				const lost = arrival + LOST[0] + Math.abs(own) * (LOST[1] - LOST[0] - 8);
				const left = Math.min(Math.max((lost + 8 - at) / 8, 0), 1);
				const away = Math.hypot(x - middle[0], y - middle[1]);
				const come = Math.min(Math.max((seen - away) / 60, 0), 1);
				letter.set([a.size, 0.78 * left * come, (letters - 1 - j) % length], n * 3);
			}
		});
		geometry.attributes.place.needsUpdate = true;
		geometry.attributes.letter.needsUpdate = true;
	};
	return { mesh, move };
}
