import type { SceneName } from '#lib/content/types.ts';

/** Characters from empty to dense. */
export const RAMP = ' .:-=+*#%@';
/** Geist Mono: a cell is 0.6em wide and 1em tall. */
export const CELL_RATIO = 0.6;
export const COLS = 78;
export const ROWS = 34;

/** A character buffer with coordinates centred on 0,0; y spans -1..1, cells are square. */
class Plot {
	private cells: string[] = [];
	readonly halfWidth = (COLS * CELL_RATIO) / ROWS;

	clear() {
		this.cells = Array<string>(COLS * ROWS).fill(' ');
	}
	private put(col: number, row: number, ch: string) {
		if (col >= 0 && col < COLS && row >= 0 && row < ROWS) this.cells[row * COLS + col] = ch;
	}
	char(x: number, y: number, ch: string) {
		this.put(
			Math.floor(((x / this.halfWidth + 1) / 2) * COLS),
			Math.floor(((y + 1) / 2) * ROWS),
			ch
		);
	}
	text(x: number, y: number, s: string) {
		const col = Math.floor(((x / this.halfWidth + 1) / 2) * COLS - s.length / 2);
		const row = Math.floor(((y + 1) / 2) * ROWS);
		[...s].forEach((ch, i) => this.put(col + i, row, ch));
	}
	line(x0: number, y0: number, x1: number, y1: number, ch: string) {
		const steps = Math.ceil(Math.hypot((x1 - x0) / CELL_RATIO, y1 - y0) * ROWS * 0.6) + 1;
		for (let i = 0; i <= steps; i++) {
			this.char(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, ch);
		}
	}
	box(x: number, y: number, w: number, h: number, ch: string) {
		this.line(x - w, y - h, x + w, y - h, ch);
		this.line(x - w, y + h, x + w, y + h, ch);
		this.line(x - w, y - h, x - w, y + h, ch);
		this.line(x + w, y - h, x + w, y + h, ch);
	}
	/** Shade every cell: 0 is empty, 1 is the densest character, below 0 leaves it alone. */
	shade(brightness: (x: number, y: number) => number) {
		for (let row = 0; row < ROWS; row++) {
			for (let col = 0; col < COLS; col++) {
				const x = (((col + 0.5) / COLS) * 2 - 1) * this.halfWidth;
				const y = ((row + 0.5) / ROWS) * 2 - 1;
				const v = brightness(x, y);
				if (v >= 0) this.put(col, row, RAMP[Math.min(9, Math.floor(v * 10))]);
			}
		}
	}
	toString() {
		let out = '';
		for (let row = 0; row < ROWS; row++) {
			out += this.cells.slice(row * COLS, (row + 1) * COLS).join('') + '\n';
		}
		return out;
	}
}

type Scene = (plot: Plot, t: number) => void;

const wave = (x: number, y: number, z: number) =>
	Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 + z * 1.9) +
	0.5 * Math.sin(y * 6.3 - x * 2.2) +
	0.4 * Math.cos(z * 5.1 + x * 4.4);

/** Two phones trading messages, each inside its own ripples. */
const federation: Scene = (plot, t) => {
	const phones = [
		{ x: -0.82, y: 0.1 + 0.05 * Math.sin(t * 0.9) },
		{ x: 0.82, y: -0.1 + 0.05 * Math.sin(t * 0.9 + 2) }
	];
	plot.shade((x, y) => {
		let v = 0;
		phones.forEach((p, i) => {
			const r = Math.hypot(x - p.x, y - p.y);
			v += Math.max(0, Math.sin(r * 13 - t * 2.4 + i * 2)) * Math.max(0, 1.05 - r) * 0.42;
		});
		return v;
	});
	phones.forEach((p, i) => {
		plot.shade((x, y) => (Math.abs(x - p.x) < 0.31 && Math.abs(y - p.y) < 0.6 ? 0 : -1));
		plot.box(p.x, p.y, 0.31, 0.6, '#');
		plot.line(p.x - 0.06, p.y - 0.52, p.x + 0.06, p.y - 0.52, '=');
		const blink = Math.sin(t * 1.3 + i * 2.4) > 0.97;
		for (const side of [-0.12, 0.12]) plot.text(p.x + side, p.y - 0.1, blink ? '--' : '@@');
		plot.text(p.x, p.y + 0.08, 'v');
		plot.text(p.x, p.y + 0.4, ['listening', 'thinking.'][(Math.floor(t / 3) + i) % 2]);
	});
	const [a, b] = phones;
	for (let k = 0; k < 6; k++) {
		const f = (t * 0.28 + k / 6) % 1;
		const x = a.x + 0.34 + (b.x - a.x - 0.68) * f;
		plot.char(x, -0.18 - 0.16 * Math.sin(f * Math.PI), '>');
		plot.char(-x, 0.18 + 0.16 * Math.sin(f * Math.PI), '<');
	}
};

/** A small planet turning under a fixed light. */
const world: Scene = (plot, t) => {
	const spin = t * 0.22;
	plot.shade((x, y) => {
		const r2 = (x * x + y * y) / 0.8;
		if (r2 > 1) {
			const orbit = Math.abs(Math.hypot(x * 0.68, (y - x * 0.22) * 2.5) - 1);
			return orbit < 0.05 ? 0.2 : 0;
		}
		const z = Math.sqrt(1 - r2);
		const u = x * Math.cos(spin) - z * Math.sin(spin);
		const w = x * Math.sin(spin) + z * Math.cos(spin);
		const land = wave(u, y, w) > 0.12 ? 1 : 0.36;
		return 0.12 + 0.86 * land * Math.max(0, -0.45 * x - 0.42 * y + 0.8 * z);
	});
	const a = t * 0.7;
	const mx = Math.cos(a) * 1.46;
	const my = Math.sin(a) * 0.4 + mx * 0.22;
	if (Math.sin(a) > 0 || mx * mx + my * my > 0.8) plot.text(mx, my, '(@)');
};

/** A round watch: ticks light up as the hand passes. */
const dial: Scene = (plot, t) => {
	const hand = (t * 0.55) % (Math.PI * 2);
	plot.shade((x, y) => {
		const r = Math.hypot(x, y);
		if (r > 0.97) return 0;
		if (r > 0.91) return 0.95;
		const a = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
		const behind = (hand - a + Math.PI * 2) % (Math.PI * 2);
		if (r > 0.6 && r < 0.84) {
			const tick = Math.abs((((a / (Math.PI * 2)) * 36) % 1) - 0.5) < 0.24;
			return tick ? 0.22 + 0.75 * Math.max(0, 1 - behind / 3.4) : 0;
		}
		return 0;
	});
	const seconds = Math.floor(t) % 60;
	plot.text(0, -0.16, `12:${String(seconds).padStart(2, '0')}`);
	plot.text(0, 0.06, 'thinG OS');
	plot.text(0, 0.26, '[ || ]');
};

/** One origin, three routes, many clients. The middle route crawls, so traffic avoids it. */
const packets: Scene = (plot, t) => {
	const left = -1.1;
	plot.box(left, 0, 0.24, 0.42, '#');
	for (const y of [-0.24, 0, 0.24]) plot.text(left, y, '[:::]');
	const routes = [-0.66, 0, 0.66];
	routes.forEach((ry, r) => {
		const slow = r === 1;
		const path = (f: number): [number, number] => {
			const bend = Math.min(1, Math.min(f, 1 - f) * 4);
			return [left + 0.28 + f * 1.62, ry * bend * bend * (3 - 2 * bend)];
		};
		for (let i = 0; i <= 70; i++) plot.char(...path(i / 70), '.');
		const n = slow ? 3 : 11;
		for (let i = 0; i < n; i++) {
			plot.char(...path((t * (slow ? 0.03 : 0.3) + i / n) % 1), slow ? 'o' : '#');
		}
		plot.text(0, ry - 0.12, slow ? '68 kB/s' : ['23 MB/s', '', 'standby'][r]);
	});
	for (let row = 0; row < 5; row++) {
		for (let col = 0; col < 2; col++) {
			const done = Math.sin(t * 0.8 + row * 1.7 + col * 2.3) > -0.35;
			plot.text(0.96 + col * 0.28, -0.72 + row * 0.36, done ? '[#]' : '[ ]');
		}
	}
};

/** A floor plan that rises into walls and turns. */
const house: Scene = (plot, t) => {
	const walls: [number, number, number, number][] = [
		[-1, -0.7, 1, -0.7],
		[1, -0.7, 1, 0.7],
		[1, 0.7, -1, 0.7],
		[-1, 0.7, -1, -0.7],
		[-0.1, -0.7, -0.1, 0.05],
		[-0.1, 0.05, -1, 0.05],
		[0.4, 0.7, 0.4, 0.1],
		[0.4, 0.1, 1, 0.1]
	];
	const rise = 0.5 - 0.5 * Math.cos(Math.min(1, ((t * 0.16) % 1) * 2.4) * Math.PI);
	const fall = 1 - Math.max(0, (((t * 0.16) % 1) - 0.88) / 0.12);
	const height = 0.62 * rise * fall;
	const a = 0.6 + t * 0.2;
	const project = (x: number, y: number, z: number): [number, number] => {
		const rx = x * Math.cos(a) - y * Math.sin(a);
		const ry = x * Math.sin(a) + y * Math.cos(a);
		return [rx * 1.12, 0.3 + ry * 0.52 - z];
	};
	for (const [x0, y0, x1, y1] of walls) {
		const n = 9;
		for (let i = 0; i <= n; i++) {
			const x = x0 + ((x1 - x0) * i) / n;
			const y = y0 + ((y1 - y0) * i) / n;
			const [px, py] = project(x, y, 0);
			const [qx, qy] = project(x, y, height);
			plot.line(px, py, qx, qy, i === 0 || i === n ? '|' : ':');
		}
		plot.line(...project(x0, y0, 0), ...project(x1, y1, 0), '.');
		plot.line(...project(x0, y0, height), ...project(x1, y1, height), '#');
	}
};

const SCENES: Record<SceneName, Scene> = { federation, world, dial, packets, house };

/** Returns a function that renders the scene at a time, in seconds, as plain text. */
export function asciiScene(name: SceneName): (t: number) => string {
	const plot = new Plot();
	return (t) => {
		plot.clear();
		SCENES[name](plot, t);
		return plot.toString();
	};
}
