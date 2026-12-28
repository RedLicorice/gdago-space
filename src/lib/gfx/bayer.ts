/** 8x8 ordered-dither thresholds in 0..1, row-major. */
export const BAYER8: Float32Array = (() => {
	let m = [[0]];
	for (let n = 0; n < 3; n++) {
		const s = m.length;
		m = Array.from({ length: s * 2 }, (_, y) =>
			Array.from({ length: s * 2 }, (_, x) => {
				const quadrant = y < s ? (x < s ? 0 : 2) : x < s ? 3 : 1;
				return 4 * m[y % s][x % s] + quadrant;
			})
		);
	}
	return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();
